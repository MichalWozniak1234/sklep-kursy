using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Katalog: przedmioty, kursy, realizacje, sylabusy, zadania, materialy, plany studiow.
/// </summary>
internal static class CatalogPhase
{
    private const int SubjectDeliveriesPerSubject = 3;

    private static readonly CourseStatus[] StatusPool =
    [
        // Kursy z przeszlosci dominuja, wiec przewaza Completed i Archived.
        CourseStatus.Completed, CourseStatus.Completed, CourseStatus.Completed,
        CourseStatus.Archived, CourseStatus.Archived,
        CourseStatus.InProgress, CourseStatus.InProgress,
        CourseStatus.Published, CourseStatus.EnrollmentOpen,
        CourseStatus.EnrollmentClosed, CourseStatus.Draft, CourseStatus.Cancelled
    ];

    public static void Run(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        context.Writer.Write(DictionaryPhase.Sequence(profile.Subjects, index =>
        {
            var entity = new Subject
            {
                Id = index,
                Code = $"P-{index:D6}",
                Title = fake.SubjectTitle(),
                Description = fake.Text(20, 120),
                CategoryId = (index - 1) % profile.Categories + 1,
                SuggestedPrice = 400m + index % 40 * 50m,
                Ects = 2 + index % 8
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        }), "Subjects");

        context.Writer.Write(SubjectDeliveries(context), "SubjectDeliveries");
        context.Writer.Write(Courses(context), "Courses");
        context.Writer.Write(CourseDeliveries(context), "CourseDeliveries");
        context.Writer.Write(CourseDeliveryLecturers(context), "CourseDeliveryLecturers");
        context.Writer.Write(Syllabi(context), "CourseSyllabi");
        context.Writer.Write(SyllabusSections(context), "CourseSyllabusSections");
        context.Writer.Write(Tasks(context), "CourseTasks");
        context.Writer.Write(GradeComponents(context), "CourseGradeComponents");
        context.Writer.Write(Tests(context), "CourseTests");
        context.Writer.Write(MaterialFolders(context), "CourseDeliveryMaterialFolders");
        context.Writer.Write(Materials(context), "CourseDeliveryMaterials");
        context.Writer.Write(StudyPlans(context), "StudyPlans");
        context.Writer.Write(StudyPlanSemesters(context), "StudyPlanSemesters");
        context.Writer.Write(StudyPlanItems(context), "StudyPlanItems");
        context.Writer.Write(StudyPlanItemHours(context), "StudyPlanItemHours");
        context.Writer.Write(StudyPlanSpecializations(context), "StudyPlanSpecializations");
        context.Writer.Write(TuitionRates(context), "StudyPlanTuitionRates");
        context.Writer.Write(UnlockRules(context), "StudyPlanUnlockRules");
        context.Writer.Write(TimeGrids(context), "TimeGrids");
        context.Writer.Write(TimeGridRanges(context), "TimeGridSemesterRanges");
    }

    private static IEnumerable<SubjectDelivery> SubjectDeliveries(GeneratorContext context)
    {
        var fake = context.Fake;
        var id = 0;

        for (var subject = 1; subject <= context.Profile.Subjects; subject++)
        {
            for (var slot = 0; slot < SubjectDeliveriesPerSubject; slot++)
            {
                var entity = new SubjectDelivery
                {
                    Id = ++id,
                    SubjectId = subject,
                    CourseDeliveryFormId = slot + 1,
                    DurationMinutes = 90 + slot * 45,
                    RequiresComputerRoom = slot == 2,
                    SortOrder = slot + 1
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<Course> Courses(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        for (var course = 1; course <= profile.Courses; course++)
        {
            var semesterId = (course - 1) % profile.Semesters + 1;
            var start = context.Layout.CourseStartDate(course, fake.Now);

            // 2% kursow "goracych" - z duzo wyzszym limitem miejsc i promocja.
            var isHot = course % 50 == 0;

            var entity = new Course
            {
                Id = course,
                SubjectId = (course - 1) % profile.Subjects + 1,
                SemesterId = semesterId,
                MainLecturerId = (course - 1) % profile.Lecturers + 1,
                Code = $"K-{course:D7}",
                IsActive = !fake.Chance(0.15),
                Status = StatusPool[course % StatusPool.Length],
                IsPromoted = isHot || fake.Chance(0.05),
                Price = 300m + course % 60 * 45m,
                Capacity = isHot ? 2000 : 30 + course % 8 * 20,
                EnrollmentStartAt = start.AddMonths(-2),
                EnrollmentEndAt = start.AddDays(21),
                StartDate = start,
                EndDate = start.AddMonths(4),
                IsCertified = fake.Chance(0.35),
                IsTranscriptAvailable = fake.Chance(0.5),
                IsSubsidized = fake.Chance(0.12),
                TotalDurationMinutes = 90 * (10 + course % 20),
                DefaultLocation = fake.City(),
                ImageUrl = course % 4 == 0
                    ? $"/uploads/course-image-library/perf-image-{course % profile.CourseImageLibraryItems + 1:D5}.webp"
                    : null,
                DefaultDeliveryModeId = (course - 1) % 5 + 1
            };

            fake.Stamp(entity, start.AddMonths(-3), isDeleted: fake.Chance(0.03));
            yield return entity;
        }
    }

    private static IEnumerable<CourseDelivery> CourseDeliveries(GeneratorContext context)
    {
        var layout = context.Layout;
        var fake = context.Fake;

        for (var course = 1; course <= context.Profile.Courses; course++)
        {
            var subjectId = (course - 1) % context.Profile.Subjects + 1;
            var count = DataLayout.DeliveriesForCourse(course);
            var firstDelivery = layout.FirstDeliveryOfCourse(course);

            for (var slot = 0; slot < count; slot++)
            {
                var subjectSlot = slot % SubjectDeliveriesPerSubject;

                var entity = new CourseDelivery
                {
                    Id = firstDelivery + slot,
                    CourseId = course,
                    SubjectDeliveryId = (subjectId - 1) * SubjectDeliveriesPerSubject + subjectSlot + 1,
                    CourseDeliveryFormId = subjectSlot + 1,
                    DurationMinutes = 90 + subjectSlot * 45,
                    SortOrder = slot + 1
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseDeliveryLecturer> CourseDeliveryLecturers(GeneratorContext context)
    {
        var fake = context.Fake;
        var lecturers = context.Profile.Lecturers;
        var id = 0;

        for (var delivery = 1; delivery <= context.Layout.TotalDeliveries; delivery++)
        {
            // Co trzecia realizacja jest prowadzona przez dwie osoby.
            var count = delivery % 3 == 0 ? 2 : 1;

            for (var slot = 0; slot < count; slot++)
            {
                var entity = new CourseDeliveryLecturer
                {
                    Id = ++id,
                    CourseDeliveryId = delivery,
                    // Kolejne wykladowcy zapewniaja unikalnosc pary (realizacja, wykladowca).
                    LecturerId = ((delivery * 7 + slot) % lecturers) + 1,
                    SortOrder = slot + 1
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseSyllabus> Syllabi(GeneratorContext context)
    {
        var fake = context.Fake;

        return DictionaryPhase.Sequence(context.Profile.Courses, course =>
        {
            var entity = new CourseSyllabus
            {
                Id = course,
                CourseId = course,
                CreditForm = course % 2 == 0 ? "Zaliczenie na ocene" : "Egzamin",
                UpdatedAt = fake.PastDate(context.YearsBack),
                UpdatedByLecturerId = (course - 1) % context.Profile.Lecturers + 1
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<CourseSyllabusSection> SyllabusSections(GeneratorContext context)
    {
        var fake = context.Fake;
        var definitions = context.SyllabusSectionDefinitionIds;
        var id = 0;

        for (var syllabus = 1; syllabus <= context.Profile.Courses; syllabus++)
        {
            foreach (var definitionId in definitions)
            {
                var entity = new CourseSyllabusSection
                {
                    Id = ++id,
                    CourseSyllabusId = syllabus,
                    SectionDefinitionId = definitionId,
                    ContentJson = $"{{\"text\":\"{fake.Text(10, 60)}\"}}"
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseTask> Tasks(GeneratorContext context)
    {
        var fake = context.Fake;
        var layout = context.Layout;
        var id = 0;

        for (var delivery = 1; delivery <= layout.TotalDeliveries; delivery++)
        {
            var course = layout.CourseOfDelivery(delivery);

            for (var slot = 0; slot < VolumeProfile.TasksPerDelivery; slot++)
            {
                var entity = new CourseTask
                {
                    Id = ++id,
                    CourseId = course,
                    CourseDeliveryId = delivery,
                    Title = $"Zadanie {slot + 1} - {fake.Text(2, 5)}",
                    Content = fake.Text(30, 200),
                    DueDate = fake.PastDate(context.YearsBack),
                    SortOrder = slot + 1,
                    AttachmentFileName = slot == 0 ? $"zadanie-{id}.pdf" : string.Empty,
                    AttachmentUrl = slot == 0 ? $"/uploads/tasks/zadanie-{id}.pdf" : string.Empty,
                    MaxPoints = 10m + slot * 10m
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseGradeComponent> GradeComponents(GeneratorContext context)
    {
        var fake = context.Fake;
        var layout = context.Layout;
        var id = 0;

        for (var course = 1; course <= context.Profile.Courses; course++)
        {
            var firstDelivery = layout.FirstDeliveryOfCourse(course);

            for (var slot = 0; slot < VolumeProfile.GradeComponentsPerCourse; slot++)
            {
                var entity = new CourseGradeComponent
                {
                    Id = ++id,
                    CourseId = course,
                    CourseDeliveryId = firstDelivery,
                    Title = $"Skladowa {slot + 1}",
                    MaxPoints = 25m,
                    SortOrder = slot + 1,
                    ComponentType = (GradeComponentType)(slot % 3),
                    // Indeks unikalny na CourseTaskId pozwala powiazac skladowa z co najwyzej
                    // jednym zadaniem - wiazemy tylko pierwsza skladowa z pierwszym zadaniem kursu.
                    CourseTaskId = slot == 0
                        ? (firstDelivery - 1) * VolumeProfile.TasksPerDelivery + 1
                        : null
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseTest> Tests(GeneratorContext context)
    {
        var fake = context.Fake;
        var layout = context.Layout;
        var id = 0;

        for (var course = 1; course <= context.Profile.Courses; course++)
        {
            for (var slot = 0; slot < VolumeProfile.TestsPerCourse; slot++)
            {
                var entity = new CourseTest
                {
                    Id = ++id,
                    CourseId = course,
                    CourseDeliveryId = layout.FirstDeliveryOfCourse(course),
                    Title = slot == 0 ? "Kolokwium" : "Egzamin koncowy",
                    Content = fake.Text(20, 150),
                    DueDate = fake.PastDate(context.YearsBack),
                    SortOrder = slot + 1,
                    AttachmentFileName = $"test-{id}.pdf",
                    AttachmentUrl = $"/uploads/tests/test-{id}.pdf"
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseDeliveryMaterialFolder> MaterialFolders(GeneratorContext context)
    {
        var fake = context.Fake;
        var layout = context.Layout;

        return DictionaryPhase.Sequence(layout.TotalDeliveries, delivery =>
        {
            var entity = new CourseDeliveryMaterialFolder
            {
                Id = delivery,
                CourseId = layout.CourseOfDelivery(delivery),
                CourseDeliveryId = delivery,
                ParentFolderId = null,
                Name = "Materialy",
                SortOrder = 1
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<CourseDeliveryMaterial> Materials(GeneratorContext context)
    {
        var fake = context.Fake;
        var layout = context.Layout;
        var id = 0;

        for (var delivery = 1; delivery <= layout.TotalDeliveries; delivery++)
        {
            var course = layout.CourseOfDelivery(delivery);

            for (var slot = 0; slot < VolumeProfile.MaterialsPerDelivery; slot++)
            {
                var entity = new CourseDeliveryMaterial
                {
                    Id = ++id,
                    CourseId = course,
                    CourseDeliveryId = delivery,
                    FolderId = delivery,
                    Title = $"Material {slot + 1}",
                    FileName = $"material-{id}.pdf",
                    AttachmentUrl = $"/uploads/materials/material-{id}.pdf",
                    SortOrder = slot + 1,
                    IsPublished = slot < 3
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<StudyPlan> StudyPlans(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.StudyPlans, plan =>
        {
            var entity = new StudyPlan
            {
                Id = plan,
                Type = plan % 10 == 0 ? StudyPlanType.ShopBundle : StudyPlanType.DegreeProgram,
                Name = $"Plan studiow {plan}",
                Code = $"PS-{plan:D5}",
                IsActive = plan % 11 != 0,
                SortOrder = plan,
                SemesterCount = VolumeProfile.SemestersPerStudyPlan,
                BadgeLabel = plan % 7 == 0 ? "Nowosc" : string.Empty,
                UniversityId = (plan - 1) % profile.Universities + 1,
                FieldOfStudyId = (plan - 1) % profile.FieldsOfStudy + 1,
                DeliveryModeId = (plan - 1) % 5 + 1,
                StudyTypeId = (plan - 1) % profile.StudyTypes + 1,
                StudyLanguageId = (plan - 1) % profile.StudyLanguages + 1,
                StudyYearsStart = fake.Now.Year - 6,
                StudyYearsEnd = fake.Now.Year + 1,
                FirstSemesterType = plan % 2 == 0 ? SemesterType.Winter : SemesterType.Summer,
                FacultyId = (plan - 1) % profile.Faculties + 1,
                AdvisorWorkerId = (plan - 1) % profile.Workers + 1
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<StudyPlanSemester> StudyPlanSemesters(GeneratorContext context)
    {
        var fake = context.Fake;
        var id = 0;

        for (var plan = 1; plan <= context.Profile.StudyPlans; plan++)
        {
            for (var number = 1; number <= VolumeProfile.SemestersPerStudyPlan; number++)
            {
                var entity = new StudyPlanSemester
                {
                    Id = ++id,
                    StudyPlanId = plan,
                    SemesterNumber = number,
                    Name = $"Semestr {number}"
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<StudyPlanItem> StudyPlanItems(GeneratorContext context)
    {
        var fake = context.Fake;
        var profile = context.Profile;
        var planSemesters = profile.StudyPlans * VolumeProfile.SemestersPerStudyPlan;
        var id = 0;

        for (var planSemester = 1; planSemester <= planSemesters; planSemester++)
        {
            for (var slot = 0; slot < VolumeProfile.ItemsPerStudyPlanSemester; slot++)
            {
                var entity = new StudyPlanItem
                {
                    Id = ++id,
                    StudyPlanSemesterId = planSemester,
                    SubjectId = (planSemester * 13 + slot) % profile.Subjects + 1,
                    CourseId = slot % 3 == 0 ? (planSemester * 17 + slot) % profile.Courses + 1 : null,
                    SortOrder = slot + 1,
                    AssessmentType = slot % 2 == 0 ? "Egzamin" : "Zalic.",
                    Language = slot % 5 == 0 ? "angielski" : "polski",
                    EctsOverride = slot % 4 == 0 ? 3 + slot % 5 : null
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<StudyPlanItemHour> StudyPlanItemHours(GeneratorContext context)
    {
        var fake = context.Fake;
        var items = context.Profile.StudyPlans
                    * VolumeProfile.SemestersPerStudyPlan
                    * VolumeProfile.ItemsPerStudyPlanSemester;
        var id = 0;

        for (var item = 1; item <= items; item++)
        {
            for (var slot = 0; slot < VolumeProfile.HoursPerStudyPlanItem; slot++)
            {
                var entity = new StudyPlanItemHour
                {
                    Id = ++id,
                    StudyPlanItemId = item,
                    CourseDeliveryFormId = slot + 1,
                    Hours = 15 + slot * 15
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<StudyPlanSpecialization> StudyPlanSpecializations(GeneratorContext context)
    {
        var profile = context.Profile;

        for (var plan = 1; plan <= profile.StudyPlans; plan++)
        {
            for (var slot = 0; slot < VolumeProfile.SpecializationsPerStudyPlan; slot++)
            {
                // Kolejne specjalnosci gwarantuja unikalnosc klucza zlozonego w obrebie planu.
                var offset = (int)((long)plan * VolumeProfile.SpecializationsPerStudyPlan % profile.Specializations);

                yield return new StudyPlanSpecialization
                {
                    StudyPlanId = plan,
                    SpecializationId = (offset + slot) % profile.Specializations + 1
                };
            }
        }
    }

    private static IEnumerable<StudyPlanTuitionRate> TuitionRates(GeneratorContext context)
    {
        var fake = context.Fake;
        var id = 0;

        for (var plan = 1; plan <= context.Profile.StudyPlans; plan++)
        {
            for (var slot = 0; slot < VolumeProfile.TuitionRatesPerStudyPlan; slot++)
            {
                var validFrom = new DateOnly(fake.Now.Year - VolumeProfile.TuitionRatesPerStudyPlan + slot, 10, 1);

                var entity = new StudyPlanTuitionRate
                {
                    Id = ++id,
                    StudyPlanId = plan,
                    MonthlyGrossAmount = 500m + slot * 120m + plan % 10 * 25m,
                    Currency = "PLN",
                    ValidFrom = validFrom,
                    ValidTo = slot == VolumeProfile.TuitionRatesPerStudyPlan - 1
                        ? null
                        : validFrom.AddYears(1).AddDays(-1),
                    ChangeReason = slot == 0 ? "Stawka poczatkowa" : "Waloryzacja"
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static IEnumerable<StudyPlanUnlockRule> UnlockRules(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.UnlockRules, index =>
        {
            // Plan cyklicznie, a numer kursu rosnie z kazdym pelnym obrotem -
            // to daje unikalna pare (plan, kurs).
            var plan = (index - 1) % profile.StudyPlans + 1;
            var course = (index - 1) / profile.StudyPlans % profile.Courses + 1;

            var entity = new StudyPlanUnlockRule
            {
                Id = index,
                StudyPlanId = plan,
                CourseId = course
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<TimeGrid> TimeGrids(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.TopUp(context, "TimeGrids", profile.TimeGrids, index =>
        {
            var entity = new TimeGrid
            {
                Id = index,
                SemesterId = (index - 1) % profile.Semesters + 1,
                ParentTimeGridId = null,
                Name = $"Siatka {index:D5}",
                ScopeType = "Base",
                Description = fake.Text(5, 25),
                WeekType = "Kazdy tydzien",
                AllowedDays = "1,2,3,4,5",
                PreferredStartTime = "08:00",
                PreferredEndTime = "20:00",
                PreferredCourseDeliveryForms = "1,2",
                AllowedCourseDeliveryForms = "1,2,3",
                AudienceGroup = index % 2 == 0 ? "Stacjonarni" : "Niestacjonarni",
                Priority = index % 10,
                IsActive = index % 13 != 0
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<TimeGridSemesterRange> TimeGridRanges(GeneratorContext context)
    {
        var fake = context.Fake;
        var profile = context.Profile;
        var existing = context.ExistingRowCount("TimeGridSemesterRanges");
        var id = 0;

        for (var grid = 1; grid <= profile.TimeGrids; grid++)
        {
            for (var slot = 0; slot < 3; slot++)
            {
                id++;
                if (id <= existing)
                {
                    continue;
                }

                var start = DateOnly.FromDateTime(fake.Now.AddYears(-slot - 1));

                var entity = new TimeGridSemesterRange
                {
                    Id = id,
                    TimeGridId = grid,
                    SemesterId = (grid - 1) % profile.Semesters + 1,
                    StartDate = start,
                    EndDate = start.AddMonths(4),
                    IncludedDates = string.Empty,
                    Name = $"Zakres {slot + 1}",
                    Priority = slot,
                    IsActive = true
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }
}
