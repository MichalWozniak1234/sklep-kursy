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
                .AsNoTracking()
                .Where(lecturer => !lecturer.IsDeleted)
                .OrderBy(lecturer => lecturer.LastName)
                .ThenBy(lecturer => lecturer.FirstName)
                .Select(lecturer => new LecturerDto
                {
                    Id = lecturer.Id,
                    TitlePrefix = lecturer.TitlePrefix,
                    FirstName = lecturer.FirstName,
                    LastName = lecturer.LastName,
                    FullName = BuildLecturerFullName(
                        lecturer.TitlePrefix,
                        lecturer.FirstName,
                        lecturer.LastName)
                })
                .ToListAsync();
        }

        public async Task<LecturerDto?> GetLecturer(int id)
        {
            return await _context.Lecturers
                .AsNoTracking()
                .Where(lecturer => !lecturer.IsDeleted && lecturer.Id == id)
                .Select(lecturer => new LecturerDto
                {
                    Id = lecturer.Id,
                    TitlePrefix = lecturer.TitlePrefix,
                    FirstName = lecturer.FirstName,
                    LastName = lecturer.LastName,
                    FullName = BuildLecturerFullName(
                        lecturer.TitlePrefix,
                        lecturer.FirstName,
                        lecturer.LastName)
                })
                .FirstOrDefaultAsync();
        }

        public async Task CreateLecturer(CreateLecturerRequest request)
        {
            var lecturer = new Lecturer
            {
                TitlePrefix = request.TitlePrefix.Trim(),
                FirstName = request.FirstName.Trim(),
                LastName = request.LastName.Trim(),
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

            lecturerFromDb.TitlePrefix = request.TitlePrefix.Trim();
            lecturerFromDb.FirstName = request.FirstName.Trim();
            lecturerFromDb.LastName = request.LastName.Trim();
            lecturerFromDb.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteLecturer(int id)
        {
            var lecturer = await _context.Lecturers
                .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);

            if (lecturer is null)
            {
                return;
            }

            var isAssignedToEdition = await _context.CourseEditionLecturers
                .AnyAsync(item =>
                    item.LecturerId == id &&
                    !item.IsDeleted &&
                    item.CourseEdition != null &&
                    !item.CourseEdition.IsDeleted);

            if (isAssignedToEdition)
            {
                throw new InvalidOperationException(
                    "Nie można usunąć prowadzącego, który jest przypisany do wydań kursów.");
            }

            var isAssignedToMeeting = await _context.CourseMeetings
                .AnyAsync(item =>
                    item.LecturerId == id &&
                    !item.IsDeleted &&
                    item.CourseEdition != null &&
                    !item.CourseEdition.IsDeleted);

            if (isAssignedToMeeting)
            {
                throw new InvalidOperationException(
                    "Nie można usunąć prowadzącego, który jest przypisany do harmonogramu.");
            }

            lecturer.IsDeleted = true;
            lecturer.DeleteDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        private static string BuildLecturerFullName(
            string? titlePrefix,
            string? firstName,
            string? lastName)
        {
            return string.Join(
                " ",
                new[] { titlePrefix, firstName, lastName }
                    .Where(value => !string.IsNullOrWhiteSpace(value))
                    .Select(value => value!.Trim()));
        }
    }
}
