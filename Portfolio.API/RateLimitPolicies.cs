using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

namespace Portfolio.API;

public static class RateLimitPolicies
{
    public const string Contact = "contact";

    /// <summary>Each IP address may send 5 messages per 15 minutes.</summary>
    public static IServiceCollection AddPortfolioRateLimiting(this IServiceCollection services, IConfiguration config)
    {
        var permits = config.GetValue("RateLimiting:ContactPermitLimit", 5);
        var window = TimeSpan.FromMinutes(config.GetValue("RateLimiting:ContactWindowMinutes", 15));

        return services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.AddPolicy(Contact, http => RateLimitPartition.GetFixedWindowLimiter(
                partitionKey: http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                factory: _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = permits,
                    Window = window,
                    QueueLimit = 0,
                }));
        });
    }
}
