namespace Sklep.Interfaces.Services;

public interface IStudentEmailGenerator
{
    Task<string> GenerateUniqueInstitutionalEmailAsync(string firstName, string lastName);
}
