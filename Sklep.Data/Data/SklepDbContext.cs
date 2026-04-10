using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data.Sklep;

namespace Sklep.Data.Data;

public class SklepDbContext : DbContext
{
    public SklepDbContext(DbContextOptions<SklepDbContext> options) : base(options)
    {
    }

    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Lecturer> Lecturers => Set<Lecturer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Course>()
            .Property(course => course.Price)
            .HasPrecision(10, 2);

        base.OnModelCreating(modelBuilder);
    }
}