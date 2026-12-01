using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Portfolio.API.Contact;
using Portfolio.API.Models;

namespace Portfolio.API.Controllers;

[ApiController]
[Route("api/contact")]
public sealed class ContactController(
    IContactNotifier notifier,
    IContactStore store,
    ILogger<ContactController> logger) : ControllerBase
{
    internal const string SuccessMessage = "Thanks! Your message is on its way. I usually reply within a day or two.";

    /// <summary>Receives a contact form submission, emails it to the owner and stores a copy.</summary>
    [HttpPost]
    [EnableRateLimiting(RateLimitPolicies.Contact)]
    [ProducesResponseType<ApiResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    [ProducesResponseType<ApiResponse>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<ApiResponse>> Post([FromBody] ContactRequest request, CancellationToken cancellationToken)
    {
        if (!string.IsNullOrWhiteSpace(request.Website))
        {
            // Bots get the same answer as people, so they have no signal to adapt to.
            logger.LogInformation("Honeypot triggered; submission dropped.");
            return Ok(ApiResponse.SuccessResult(SuccessMessage));
        }

        var message = ContactMessage.From(request);

        try
        {
            message.NotificationSent = await notifier.NotifyAsync(message, cancellationToken);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            logger.LogError(ex, "Sending notification for message {Id} failed.", message.Id);
        }

        var stored = false;
        try
        {
            await store.SaveAsync(message, cancellationToken);
            stored = true;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Storing message {Id} failed.", message.Id);
        }

        if (!message.NotificationSent && !stored)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, ApiResponse.ErrorResult(
                "Sorry, the message could not be delivered right now. Please email me directly."));
        }

        return Ok(ApiResponse.SuccessResult(SuccessMessage));
    }
}
