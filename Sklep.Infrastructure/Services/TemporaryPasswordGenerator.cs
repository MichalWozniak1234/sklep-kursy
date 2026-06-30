using System.Security.Cryptography;

namespace Sklep.Infrastructure.Services;

internal static class TemporaryPasswordGenerator
{
    private const string Letters = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
    private const string Digits = "23456789";

    public static string Generate(int length = 12)
    {
        if (length < 8)
        {
            throw new ArgumentOutOfRangeException(nameof(length), "Hasło musi mieć co najmniej 8 znaków.");
        }

        var chars = new char[length];
        chars[0] = Digits[RandomNumberGenerator.GetInt32(Digits.Length)];

        for (var index = 1; index < length; index++)
        {
            var alphabet = Letters;
            chars[index] = alphabet[RandomNumberGenerator.GetInt32(alphabet.Length)];
        }

        Shuffle(chars);
        return new string(chars);
    }

    private static void Shuffle(Span<char> chars)
    {
        for (var index = chars.Length - 1; index > 0; index--)
        {
            var swapIndex = RandomNumberGenerator.GetInt32(index + 1);
            (chars[index], chars[swapIndex]) = (chars[swapIndex], chars[index]);
        }
    }
}
