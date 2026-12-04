namespace Sklep.DataGenerator;

/// <summary>
/// Liczebnosci rekordow. Skalowane sa tylko "pokretla" strukturalne
/// (liczba studentow, kursow, zamowien...), a tabele iloczynowe wynikaja z nich
/// przez stale mnozniki - dzieki temu przy kazdej skali zachowany jest ten sam
/// ksztalt danych (np. grupa kursowa zawsze ma 50 czlonkow).
/// </summary>
internal sealed class VolumeProfile
{
    private readonly double _scale;

    private VolumeProfile(string name, double scale)
    {
        Name = name;
        _scale = scale;
    }

    public string Name { get; }

    public static VolumeProfile Smoke { get; } = new("smoke", 0.0004);

    public static VolumeProfile Medium { get; } = new("medium", 0.05);

    public static VolumeProfile Large { get; } = new("large", 1.0);

    public static VolumeProfile ExtraLarge { get; } = new("xl", 3.0);

    public static VolumeProfile Parse(string value) => value.ToLowerInvariant() switch
    {
        "smoke" => Smoke,
        "medium" => Medium,
        "large" => Large,
        "xl" or "extralarge" => ExtraLarge,
        _ => throw new ArgumentException(
            $"Nieznany profil '{value}'. Dostepne: smoke, medium, large, xl.")
    };

    // --- Stale ksztaltu danych (niezalezne od skali) ---

    public const int CourseGroupsPerCourse = 2;

    public const int MembersPerCourseGroup = 50;

    public const int MeetingsPerDelivery = 27;

    /// <summary>
    /// Co ktore spotkanie dostaje pelna liste obecnosci. Swiadomie nie generujemy
    /// iloczynu wszystkich spotkan i czlonkow (bylo by ~60 mln wierszy i ~150 GB) -
    /// zamiast tego podzbior spotkan dostaje realistyczne 50 wpisow kazde.
    /// </summary>
    public const int AttendanceEveryNthMeeting = 10;

    public const int GradeComponentsPerCourse = 4;

    public const int TasksPerDelivery = 2;

    public const int TestsPerCourse = 2;

    public const int MaterialsPerDelivery = 4;

    public const int SemestersPerStudyPlan = 7;

    public const int ItemsPerStudyPlanSemester = 10;

    public const int HoursPerStudyPlanItem = 2;

    public const int SpecializationsPerStudyPlan = 3;

    public const int TuitionRatesPerStudyPlan = 3;

    public const int InstallmentsPerAgreement = 12;

    public const int AddressesPerBuyerProfile = 2;

    // --- Pokretla skalowane ---

    public int Semesters => Scaled(20, 4);

    public int Categories => Scaled(50, 6);

    public int Rooms => Scaled(300, 8);

    public int LecturerTitles => 8;

    public int Universities => Scaled(5, 2);

    public int FieldsOfStudy => Scaled(30, 3);

    public int Faculties => Scaled(15, 2);

    public int Specializations => Scaled(60, 4);

    public int StudyLanguages => 4;

    public int StudyTypes => 3;

    public int ScheduleWeekTypes => 3;

    public int ScheduleHolidays => Scaled(40, 5);

    public int Subjects => Scaled(2_000, 20);

    public int Courses => Scaled(30_000, 40);

    public int Students => Scaled(350_000, 300);

    public int Customers => Scaled(60_000, 60);

    public int Workers => Scaled(8_000, 20);

    public int Lecturers => Scaled(5_000, 10);

    public int StudentGroups => Scaled(12_000, 10);

    public int StudyPlans => Scaled(300, 5);

    public int TimeGrids => Scaled(500, 4);

    public int CourseImageLibraryItems => Scaled(500, 5);

    public int Enrollments => Scaled(2_500_000, 500);

    public int Orders => Scaled(400_000, 100);

    public int BillingAgreements => Scaled(300_000, 100);

    public int TuitionDiscountRequests => Scaled(30_000, 10);

    public int PortalAnnouncements => Scaled(2_000, 5);

    public int PortalNewsArticles => Scaled(3_000, 5);

    public int AnnouncementReadsPerAnnouncement => Scaled(750, 5);

    public int PortalNotifications => Scaled(2_000_000, 200);

    public int AuditLogs => Scaled(2_000_000, 200);

    public int SecurityLogs => Scaled(1_000_000, 100);

    public int RefreshTokens => Scaled(500_000, 50);

    public int MobileLoginTickets => Scaled(200_000, 20);

    /// <summary>Liczba kursow, dla ktorych generujemy pelne wpisy ocen czastkowych.</summary>
    public int GradedCourses => Math.Min(Courses, Scaled(10_000, 20));

    /// <summary>Liczba zadan, dla ktorych generujemy oddania studentow.</summary>
    public int TasksWithSubmissions => Scaled(24_000, 20);

    public int UnlockRules => Scaled(5_000, 5);

    // --- Wartosci pochodne ---

    public int CourseGroups => Courses * CourseGroupsPerCourse;

    public long CourseGroupMembers => (long)CourseGroups * MembersPerCourseGroup;

    public int TotalUsers => Students + Customers + Workers;

    public long StudentCharges => (long)BillingAgreements * InstallmentsPerAgreement;

    private int Scaled(int baseCount, int minimum) =>
        Math.Max(minimum, (int)Math.Round(baseCount * _scale));
}
