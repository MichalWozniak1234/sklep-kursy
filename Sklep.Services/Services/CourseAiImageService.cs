using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Options;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.CourseImages;
using Sklep.Models.Options;

namespace Sklep.Services.Services;

public class CourseAiImageService : ICourseAiImageService
{
    private readonly HttpClient _httpClient;
    private readonly OpenAIOptions _options;

    public CourseAiImageService(HttpClient httpClient, IOptions<OpenAIOptions> options)
    {
        _httpClient = httpClient;
        _options = options.Value;
    }

    public async Task<byte[]> GenerateImageAsync(
        CourseImageGenerationContextDto context,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(_options.ApiKey))
        {
            throw new InvalidOperationException("Brak konfiguracji OpenAI:ApiKey.");
        }

        var prompt = BuildPrompt(context);
        using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.openai.com/v1/images/generations");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _options.ApiKey);
        request.Content = JsonContent.Create(new
        {
            model = string.IsNullOrWhiteSpace(_options.ImageModel) ? "gpt-image-1" : _options.ImageModel,
            prompt,
            size = string.IsNullOrWhiteSpace(_options.ImageSize) ? "1536x1024" : _options.ImageSize,
            quality = string.IsNullOrWhiteSpace(_options.ImageQuality) ? "medium" : _options.ImageQuality,
            n = 1
        });

        using var response = await _httpClient.SendAsync(request, cancellationToken);
        var responseBody = await response.Content.ReadAsStringAsync(cancellationToken);

        if (!response.IsSuccessStatusCode)
        {
            throw new InvalidOperationException(GetOpenAiErrorMessage(responseBody));
        }

        using var document = JsonDocument.Parse(responseBody);
        var data = document.RootElement.GetProperty("data");
        if (data.GetArrayLength() == 0 ||
            !data[0].TryGetProperty("b64_json", out var b64JsonElement))
        {
            throw new InvalidOperationException("OpenAI nie zwrocilo obrazu w odpowiedzi.");
        }

        return Convert.FromBase64String(b64JsonElement.GetString() ?? string.Empty);
    }

    private static string BuildPrompt(CourseImageGenerationContextDto context)
    {
        return $"""
            Wygeneruj profesjonalna grafike okladkowa do kursu online na księżycu.

            Tytul przedmiotu: {context.SubjectTitle}
            Kategoria: {context.CategoryName}
            Opis przedmiotu: {StripHtml(context.SubjectDescription)}

            Styl: nowoczesny, edukacyjny, profesjonalny, realistyczny.
            Format: poziomy baner do sklepu z kursami.
            Bez napisow, bez liter, bez logotypow, bez znakow wodnych.
            Obraz ma promowac kurs i pasowac do platformy edukacyjnej.
            """;
    }

    private static string StripHtml(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return string.Empty;
        }

        var result = value
            .Replace("<p>", " ", StringComparison.OrdinalIgnoreCase)
            .Replace("</p>", " ", StringComparison.OrdinalIgnoreCase)
            .Replace("<br>", " ", StringComparison.OrdinalIgnoreCase)
            .Replace("<br/>", " ", StringComparison.OrdinalIgnoreCase)
            .Replace("<br />", " ", StringComparison.OrdinalIgnoreCase);

        return result.Length > 1500 ? result[..1500] : result;
    }

    private static string GetOpenAiErrorMessage(string responseBody)
    {
        try
        {
            using var document = JsonDocument.Parse(responseBody);
            if (document.RootElement.TryGetProperty("error", out var error) &&
                error.TryGetProperty("message", out var message))
            {
                return $"OpenAI: {message.GetString()}";
            }
        }
        catch (JsonException)
        {
            // Return the generic message below.
        }

        return "Nie udalo sie wygenerowac obrazu przez OpenAI.";
    }
}
