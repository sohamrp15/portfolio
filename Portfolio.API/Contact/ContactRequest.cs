using System.ComponentModel.DataAnnotations;

namespace Portfolio.API.Contact;

/// <summary>Payload posted by the contact form on the website.</summary>
public sealed class ContactRequest
{
    [Required, StringLength(100, MinimumLength = 2)]
    public string Name { get; init; } = string.Empty;

    [Required, EmailAddress, StringLength(150)]
    public string Email { get; init; } = string.Empty;

    [StringLength(150)]
    public string? Subject { get; init; }

    [Required, StringLength(2000, MinimumLength = 10)]
    public string Message { get; init; } = string.Empty;

    /// <summary>
    /// Honeypot field. It is hidden from people, so any value here means a bot filled the form.
    /// </summary>
    [StringLength(200)]
    public string? Website { get; init; }
}
