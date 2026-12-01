using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Portfolio.API;
using Portfolio.API.Contact;
using Portfolio.API.Data;

var builder = WebApplication.CreateBuilder(args);

// Hosting platforms (Render, Fly.io, Azure) inject PORT; default to 5080 locally.
var port = Environment.GetEnvironmentVariable("PORT") ?? "5080";
builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
builder.WebHost.ConfigureKestrel(o =>
{
    o.AddServerHeader = false;
    o.Limits.MaxRequestBodySize = 16 * 1024; // a contact message never needs more
});

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();
builder.Services.AddPortfolioRateLimiting(builder.Configuration);

// Behind the platform's proxy, trust exactly one hop so the rate limiter sees the real client IP.
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    o.ForwardLimit = 1;
    o.KnownIPNetworks.Clear();
    o.KnownProxies.Clear();
});

// ---- Contact pipeline ----
builder.Services.Configure<ResendOptions>(builder.Configuration.GetSection(ResendOptions.Section));
builder.Services.AddHttpClient<IContactNotifier, ResendContactNotifier>(c => c.Timeout = TimeSpan.FromSeconds(10));

var connectionString = builder.Configuration.GetConnectionString("Portfolio");
var useDatabase = !string.IsNullOrWhiteSpace(connectionString);
if (useDatabase)
{
    builder.Services.AddDbContext<PortfolioDbContext>(o => o.UseNpgsql(connectionString,
        npgsql => npgsql.EnableRetryOnFailure(maxRetryCount: 3)));
    builder.Services.AddScoped<IContactStore, EfContactStore>();
}
else
{
    builder.Services.AddScoped<IContactStore, NullContactStore>();
}

// ---- CORS: only the real site may call the API ----
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins(allowedOrigins)
    .WithMethods("POST")
    .WithHeaders("Content-Type")
    .SetPreflightMaxAge(TimeSpan.FromHours(1))));

var app = builder.Build();

app.UseForwardedHeaders();
app.UseExceptionHandler();
app.Use(async (context, next) =>
{
    var headers = context.Response.Headers;
    headers.XContentTypeOptions = "nosniff";
    headers.XFrameOptions = "DENY";
    headers["Referrer-Policy"] = "no-referrer";
    headers.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
    if (!app.Environment.IsDevelopment())
    {
        headers.StrictTransportSecurity = "max-age=31536000; includeSubDomains";
    }
    await next();
});

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors();
app.UseRateLimiter();

app.MapControllers();
app.MapHealthChecks("/health");
app.MapGet("/", () => Results.Ok(new { name = "Portfolio API", status = "ok" })).ExcludeFromDescription();

if (useDatabase)
{
    await using var scope = app.Services.CreateAsyncScope();
    try
    {
        await scope.ServiceProvider.GetRequiredService<PortfolioDbContext>().Database.MigrateAsync();
    }
    catch (Exception ex)
    {
        // Email delivery still works without the database, so log loudly instead of crashing.
        app.Logger.LogError(ex, "Database migration failed; messages will not be stored until this is fixed.");
    }
}

await app.RunAsync();

public partial class Program;
