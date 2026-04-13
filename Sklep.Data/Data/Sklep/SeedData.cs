using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Sklep.Data.Data;

namespace Sklep.Data.Data.Sklep
{
    public static class SeedData
    {
        public static void Initialize(SklepDbContext context)
        {
            if (context == null) throw new ArgumentNullException(nameof(context));

            // If there's any data already present, do not seed.
            if (context.Categories.Any() || context.Lecturers.Any() || context.Courses.Any())
            {
                return;
            }

            var categories = new List<Category>
            {
                new Category { Name = "Programming" },
                new Category { Name = "Design" },
                new Category { Name = "Marketing" }
            };

            var lecturers = new List<Lecturer>
            {
                new Lecturer { FirstName = "Jan", LastName = "Kowalski" },
                new Lecturer { FirstName = "Anna", LastName = "Nowak" }
            };

            context.Categories.AddRange(categories);
            context.Lecturers.AddRange(lecturers);
            context.SaveChanges();

            var courses = new List<Course>
            {
                new Course
                {
                    Code = "PRG001",
                    Title = "C# dla początkujących",
                    Description = "Podstawy programowania w C#.",
                    Price = 199.99m,
                    CategoryId = categories[0].Id,
                    LecturerId = lecturers[0].Id
                },
                new Course
                {
                    Code = "DSN001",
                    Title = "Wprowadzenie do UI/UX",
                    Description = "Podstawy projektowania interfejsów użytkownika.",
                    Price = 149.99m,
                    CategoryId = categories[1].Id,
                    LecturerId = lecturers[1].Id
                }
            };

            context.Courses.AddRange(courses);
            context.SaveChanges();
        }
    }
}
