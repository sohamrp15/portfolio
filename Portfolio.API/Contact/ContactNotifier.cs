using System.Net;
using System.Net.Http.Headers;
using Microsoft.Extensions.Options;

namespace Portfolio.API.Contact;

public interface IContactNotifier
{
    /// <returns><c>true</c> when the notification was accepted by the provider.</returns>
    Task<bool> NotifyAsync(ContactMessage message, CancellationToken cancellationToken);
}

public sealed class ResendOptions
{
    public const string Section = "Resend";

    /// <summary>API key from resend.com. Set via environment variable <c>Resend__ApiKey</c>; never commit it.</summary>
    public string? ApiKey { get; init; }

    /// <summary>Sender. <c>onboarding@resend.dev</c> works without a verified domain.</summary>
    public string From { get; init; } = "Portfolio <onboarding@resend.dev>";

    /// <summary>Where contact messages are delivered.</summary>
    public string? To { get; init; }

    public bool IsConfigured => !string.IsNullOrWhiteSpace(ApiKey) && !string.IsNullOrWhiteSpace(To);
}

/// <summary>Sends the notification email through the Resend HTTP API (no SMTP ports needed).</summary>
internal sealed class ResendContactNotifier(
    HttpClient http,
    IOptions<ResendOptions> options,
    ILogger<ResendContactNotifier> logger) : IContactNotifier
{
    public async Task<bool> NotifyAsync(ContactMessage message, CancellationToken cancellationToken)
    {
        var settings = options.Value;
        if (!settings.IsConfigured)
        {
            logger.LogWarning("Resend is not configured; skipping email for message {Id}.", message.Id);
            return false;
        }

        var subject = message.Subject is null
            ? $"Portfolio: new message from {message.Name}"
            : $"Portfolio: {message.Subject}";

        using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.resend.com/emails")
        {
            Content = JsonContent.Create(new
            {
                from = settings.From,
                to = new[] { settings.To },
                reply_to = message.Email,
                subject,
                html = BuildHtml(message),
                text = $"{message.Name} <{message.Email}>\n\n{message.Message}",
            }),
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", settings.ApiKey);

        using var response = await http.SendAsync(request, cancellationToken);
        if (response.IsSuccessStatusCode)
        {
            return true;
        }

        logger.LogError("Resend rejected message {Id} with status {Status}.", message.Id, (int)response.StatusCode);
        return false;
    }

    /// <summary>Every visitor-supplied value is HTML-encoded so a message cannot inject markup into the inbox.</summary>
    internal static string BuildHtml(ContactMessage m)
    {
        static string E(string? s) => WebUtility.HtmlEncode(s ?? string.Empty);
        var body = E(m.Message).Replace("\n", "<br>");
        return $"""
            <div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#111">
              <h2 style="margin:0 0 16px">New message from your portfolio</h2>
              <p style="margin:4px 0"><strong>Name:</strong> {E(m.Name)}</p>
              <p style="margin:4px 0"><strong>Email:</strong> {E(m.Email)}</p>
              <p style="margin:4px 0"><strong>Subject:</strong> {E(m.Subject ?? "(none)")}</p>
              <div style="margin-top:16px;padding:16px;background:#f4f4f5;border-radius:8px;line-height:1.6">{body}</div>
              <p style="margin-top:16px;font-size:12px;color:#666">Received {m.ReceivedAt:yyyy-MM-dd HH:mm} UTC · reply directly to this email.</p>
            </div>
            """;
    }
}
