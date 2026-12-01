namespace Portfolio.API.Contact;

/// <summary>A contact form submission, as stored in the database.</summary>
public sealed class ContactMessage
{
    public Guid Id { get; init; } = Guid.CreateVersion7();
    public required string Name { get; init; }
    public required string Email { get; init; }
    public string? Subject { get; init; }
    public required string Message { get; init; }
    public DateTimeOffset ReceivedAt { get; init; } = DateTimeOffset.UtcNow;
    public bool NotificationSent { get; set; }

    public static ContactMessage From(ContactRequest request) => new()
    {
        Name = request.Name.Trim(),
        Email = request.Email.Trim(),
        Subject = string.IsNullOrWhiteSpace(request.Subject) ? null : request.Subject.Trim(),
        Message = request.Message.Trim(),
    };
}
