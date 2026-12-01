namespace Portfolio.API.Models;

/// <summary>Uniform response envelope returned by the API.</summary>
public sealed class ApiResponse
{
    public bool Success { get; init; }
    public string Message { get; init; } = string.Empty;

    public static ApiResponse SuccessResult(string message) => new() { Success = true, Message = message };

    public static ApiResponse ErrorResult(string message) => new() { Success = false, Message = message };
}
