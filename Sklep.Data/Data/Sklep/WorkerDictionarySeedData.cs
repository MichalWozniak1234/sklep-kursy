using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;

namespace Sklep.Data.Data.Sklep;

public static class WorkerDictionarySeedData
{
  public static void Initialize(SklepDbContext context)
  {
    EnsureDepartments(context);
    EnsureJobPositions(context);
    context.SaveChanges();
  }

  private static void EnsureDepartments(SklepDbContext context)
  {
    var seeds = new[]
    {
      new { Name = "Dydaktyka", Code = "DIDAKTYKA" },
      new { Name = "Marketing", Code = "MARKETING" },
      new { Name = "IT", Code = "IT" },
      new { Name = "Administracja", Code = "ADMIN" },
      new { Name = "Rekrutacja", Code = "REKRUTACJA" }
    };

    foreach (var seed in seeds)
    {
      var existing = context.Departments
        .IgnoreQueryFilters()
        .FirstOrDefault(item => item.Name == seed.Name);

      if (existing is null)
      {
        context.Departments.Add(new Department
        {
          Name = seed.Name,
          Code = seed.Code
        });
      }
      else if (!existing.IsDeleted)
      {
        existing.Code = seed.Code;
      }
    }
  }

  private static void EnsureJobPositions(SklepDbContext context)
  {
    var seeds = new[]
    {
      new { Name = "Wykładowca", Code = "LECTURER" },
      new { Name = "Specjalista ds. marketingu", Code = "MARKETING" },
      new { Name = "Kamerzysta", Code = "CAMERAMAN" },
      new { Name = "Pracownik biurowy", Code = "OFFICE" },
      new { Name = "Administrator", Code = "ADMIN" }
    };

    foreach (var seed in seeds)
    {
      var existing = context.JobPositions
        .IgnoreQueryFilters()
        .FirstOrDefault(item => item.Name == seed.Name);

      if (existing is null)
      {
        context.JobPositions.Add(new JobPosition
        {
          Name = seed.Name,
          Code = seed.Code
        });
      }
      else if (!existing.IsDeleted)
      {
        existing.Code = seed.Code;
      }
    }
  }
}
