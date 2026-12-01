using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Portfolio.API.Contact;

namespace Portfolio.API.Tests;

public sealed class ContactApiTests
{
    private static readonly object ValidMessage = new
    {
        name = "Ada Lovelace",
        email = "ada@example.com",
        subject = "Hello",
        message = "I would like to talk about a role on our team.",
    };

    private sealed class FakeNotifier(bool result = true) : IContactNotifier
    {
        public List<ContactMessage> Sent { get; } = [];

        public Task<bool> NotifyAsync(ContactMessage message, CancellationToken cancellationToken)
        {
            Sent.Add(message);
            return Task.FromResult(result);
        }
    }

    private sealed class FakeStore(bool fail = false) : IContactStore
    {
        public List<ContactMessage> Saved { get; } = [];

        public Task SaveAsync(ContactMessage message, CancellationToken cancellationToken)
        {
            if (fail) throw new InvalidOperationException("db down");
            Saved.Add(message);
            return Task.CompletedTask;
        }
    }

    private static HttpClient CreateClient(FakeNotifier notifier, FakeStore store, int permitLimit = 100) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
        {
            b.UseSetting("RateLimiting:ContactPermitLimit", permitLimit.ToString());
            b.ConfigureTestServices(s =>
            {
                s.AddSingleton<IContactNotifier>(notifier);
                s.AddSingleton<IContactStore>(store);
            });
        }).CreateClient();

    [Fact]
    public async Task Valid_message_is_emailed_and_stored()
    {
        var notifier = new FakeNotifier();
        var store = new FakeStore();
        var response = await CreateClient(notifier, store).PostAsJsonAsync("/api/contact", ValidMessage);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Single(notifier.Sent);
        Assert.True(Assert.Single(store.Saved).NotificationSent);
    }

    [Theory]
    [InlineData("", "ada@example.com", "A long enough message.")]
    [InlineData("Ada", "not-an-email", "A long enough message.")]
    [InlineData("Ada", "ada@example.com", "short")]
    public async Task Invalid_input_is_rejected(string name, string email, string message)
    {
        var notifier = new FakeNotifier();
        var response = await CreateClient(notifier, new FakeStore())
            .PostAsJsonAsync("/api/contact", new { name, email, message });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(notifier.Sent);
    }

    [Fact]
    public async Task Honeypot_submission_looks_successful_but_is_dropped()
    {
        var notifier = new FakeNotifier();
        var store = new FakeStore();
        var response = await CreateClient(notifier, store).PostAsJsonAsync("/api/contact", new
        {
            name = "Bot", email = "bot@example.com", message = "Buy cheap things now!!", website = "http://spam",
        });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Empty(notifier.Sent);
        Assert.Empty(store.Saved);
    }

    [Fact]
    public async Task Message_still_succeeds_when_only_the_database_fails()
    {
        var response = await CreateClient(new FakeNotifier(), new FakeStore(fail: true))
            .PostAsJsonAsync("/api/contact", ValidMessage);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Returns_503_when_email_and_database_both_fail()
    {
        var response = await CreateClient(new FakeNotifier(result: false), new FakeStore(fail: true))
            .PostAsJsonAsync("/api/contact", ValidMessage);

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
    }

    [Fact]
    public async Task Too_many_messages_from_one_client_are_rate_limited()
    {
        var client = CreateClient(new FakeNotifier(), new FakeStore(), permitLimit: 2);

        await client.PostAsJsonAsync("/api/contact", ValidMessage);
        await client.PostAsJsonAsync("/api/contact", ValidMessage);
        var third = await client.PostAsJsonAsync("/api/contact", ValidMessage);

        Assert.Equal(HttpStatusCode.TooManyRequests, third.StatusCode);
    }

    [Fact]
    public void Email_body_html_encodes_visitor_input()
    {
        var html = ResendContactNotifier.BuildHtml(new ContactMessage
        {
            Name = "<script>alert(1)</script>", Email = "a@b.c", Message = "<img src=x onerror=alert(1)>",
        });

        Assert.DoesNotContain("<script>", html);
        Assert.DoesNotContain("<img", html);
        Assert.Contains("&lt;script&gt;", html);
    }

    [Fact]
    public async Task Health_endpoint_reports_healthy()
    {
        var response = await CreateClient(new FakeNotifier(), new FakeStore()).GetAsync("/health");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}
