using Portfolio.API.Data;

namespace Portfolio.API.Contact;

public interface IContactStore
{
    Task SaveAsync(ContactMessage message, CancellationToken cancellationToken);
}

/// <summary>Stores messages in PostgreSQL so nothing is lost if the email provider is down.</summary>
internal sealed class EfContactStore(PortfolioDbContext db) : IContactStore
{
    public async Task SaveAsync(ContactMessage message, CancellationToken cancellationToken)
    {
        db.ContactMessages.Add(message);
        await db.SaveChangesAsync(cancellationToken);
    }
}

/// <summary>Used when no database is configured (local development, tests).</summary>
internal sealed class NullContactStore(ILogger<NullContactStore> logger) : IContactStore
{
    public Task SaveAsync(ContactMessage message, CancellationToken cancellationToken)
    {
        logger.LogInformation("No database configured; contact message {Id} was not persisted.", message.Id);
        return Task.CompletedTask;
    }
}
