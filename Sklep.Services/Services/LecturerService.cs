using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Requests.Lecturers;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class LecturerService : BaseService, ILecturerService
    {
        public LecturerService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<LecturerDto>> GetAllLecturers()
        {
            return await _context.Lecturers
                .Where(lecturer => !lecturer.IsDeleted)
                .OrderBy(lecturer => lecturer.LastName)
                .ThenBy(lecturer => lecturer.FirstName)
                .Select(lecturer => new LecturerDto
                {
                    Id = lecturer.Id,
                    FirstName = lecturer.FirstName,
                    LastName = lecturer.LastName,
                    FullName = lecturer.FirstName + " " + lecturer.LastName
                })
                .ToListAsync();
        }

        public async Task<LecturerDto?> GetLecturer(int id)
        {
            return await _context.Lecturers
                .Where(lecturer => !lecturer.IsDeleted && lecturer.Id == id)
                .Select(lecturer => new LecturerDto
                {
                    Id = lecturer.Id,
                    FirstName = lecturer.FirstName,
                    LastName = lecturer.LastName,
                    FullName = lecturer.FirstName + " " + lecturer.LastName
                })
                .FirstOrDefaultAsync();
        }

        public async Task CreateLecturer(CreateLecturerRequest request)
        {
            var lecturer = new Lecturer
            {
                FirstName = request.FirstName,
                LastName = request.LastName,
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            _context.Lecturers.Add(lecturer);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateLecturer(UpdateLecturerRequest request)
        {
            var lecturerFromDb = await _context.Lecturers
                .FirstOrDefaultAsync(lecturer => lecturer.Id == request.Id && !lecturer.IsDeleted);

            if (lecturerFromDb is null)
            {
                return;
            }

            lecturerFromDb.FirstName = request.FirstName;
            lecturerFromDb.LastName = request.LastName;
            lecturerFromDb.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteLecturer(int id)
        {
            var lecturer = await _context.Lecturers
                .Include(item => item.Courses)
                .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);

            if (lecturer is null)
            {
                return;
            }

            if (lecturer.Courses.Any(course => !course.IsDeleted))
            {
                throw new InvalidOperationException("Nie można usunąć prowadzącego, który jest przypisany do kursów.");
            }

            lecturer.IsDeleted = true;
            lecturer.DeleteDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }
    }
}
