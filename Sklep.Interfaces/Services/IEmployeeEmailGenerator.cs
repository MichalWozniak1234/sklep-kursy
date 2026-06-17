namespace Sklep.Interfaces.Services;

public interface IEmployeeEmailGenerator
{
    Task<string> GenerateUniqueInstitutionalEmailAsync(string firstName, string lastName);
}
