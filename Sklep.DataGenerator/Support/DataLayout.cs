namespace Sklep.DataGenerator.Support;

/// <summary>
/// Deterministyczny uklad identyfikatorow. Kazdy klucz glowny i obcy da sie policzyc
/// wzorem z indeksu wiersza, wiec generator nie musi trzymac w pamieci zadnych slownikow
/// przelozen - to warunek konieczny, zeby zaladowac 35 mln wierszy przy stalym zuzyciu RAM.
/// </summary>
internal sealed class DataLayout
{
    private readonly int[] _firstDeliveryByCourse;
    private readonly int[] _courseByDelivery;

    public DataLayout(VolumeProfile profile)
    {
        Profile = profile;

        // Kursy maja naprzemiennie 2 albo 3 realizacje (srednio 2,5).
        _firstDeliveryByCourse = new int[profile.Courses + 2];
        var nextDeliveryId = 1;

        for (var course = 1; course <= profile.Courses; course++)
        {
            _firstDeliveryByCourse[course] = nextDeliveryId;
            nextDeliveryId += DeliveriesForCourse(course);
        }

        _firstDeliveryByCourse[profile.Courses + 1] = nextDeliveryId;
        TotalDeliveries = nextDeliveryId - 1;

        _courseByDelivery = new int[TotalDeliveries + 1];

        for (var course = 1; course <= profile.Courses; course++)
        {
            for (var delivery = _firstDeliveryByCourse[course]; delivery < _firstDeliveryByCourse[course + 1]; delivery++)
            {
                _courseByDelivery[delivery] = course;
            }
        }
    }

    public VolumeProfile Profile { get; }

    public int TotalDeliveries { get; }

    public long TotalMeetings => (long)TotalDeliveries * VolumeProfile.MeetingsPerDelivery;

    public long TotalAttendances =>
        TotalMeetings / VolumeProfile.AttendanceEveryNthMeeting * VolumeProfile.MembersPerCourseGroup;

    public static int DeliveriesForCourse(int courseId) => 2 + (courseId % 2);

    public int FirstDeliveryOfCourse(int courseId) => _firstDeliveryByCourse[courseId];

    public int CourseOfDelivery(int deliveryId) => _courseByDelivery[deliveryId];

    public int FirstMeetingOfDelivery(int deliveryId) =>
        (deliveryId - 1) * VolumeProfile.MeetingsPerDelivery + 1;

    public int DeliveryOfMeeting(int meetingId) =>
        (meetingId - 1) / VolumeProfile.MeetingsPerDelivery + 1;

    /// <summary>Grupa kursowa, do ktorej przypisujemy oceny, obecnosci i oddania zadan.</summary>
    public static int PrimaryCourseGroupOfCourse(int courseId) =>
        (courseId - 1) * VolumeProfile.CourseGroupsPerCourse + 1;

    public static int FirstMemberOfCourseGroup(int courseGroupId) =>
        (courseGroupId - 1) * VolumeProfile.MembersPerCourseGroup + 1;

    /// <summary>
    /// Student na danym miejscu w grupie kursowej. Kolejne miejsca dostaja kolejnych
    /// studentow, co gwarantuje unikalnosc pary (grupa, student) wymaganą przez indeks
    /// filtrowany i jednoczesnie daje realistyczne zgrupowanie rocznikowe.
    /// </summary>
    public int StudentOfCourseGroupSlot(int courseGroupId, int slot)
    {
        var students = Profile.Students;
        var offset = (int)((long)courseGroupId * 37 % students);
        return (offset + slot) % students + 1;
    }

    public int StudentGroupOfStudent(int studentIndex) =>
        (studentIndex - 1) % Profile.StudentGroups + 1;

    // --- Identyfikatory uzytkownikow ---
    // Uzytkownicy maja klucz tekstowy, wiec zamiast losowych GUID-ow uzywamy
    // deterministycznych identyfikatorow wyliczanych z indeksu.

    public const string UserIdPrefix = "perf-usr-";

    public static string UserId(int userIndex) => UserIdPrefix + userIndex.ToString("D9");

    public string StudentUserId(int studentIndex) => UserId(studentIndex);

    public string CustomerUserId(int customerIndex) => UserId(Profile.Students + customerIndex);

    public string WorkerUserId(int workerIndex) => UserId(Profile.Students + Profile.Customers + workerIndex);

    /// <summary>
    /// Data startu kursu wyliczona deterministycznie (bez losowania), zeby faza katalogu
    /// i faza spotkan zgadzaly sie co do harmonogramu tego samego kursu.
    /// Semestr 1 jest najstarszy, ostatni najnowszy.
    /// </summary>
    public DateTime CourseStartDate(int courseId, DateTime now)
    {
        var semesterId = (courseId - 1) % Profile.Semesters + 1;
        var yearsBack = (Profile.Semesters - semesterId) / 2.0;
        return now.Date.AddDays(-yearsBack * 365.25).AddDays(courseId % 30);
    }

    // --- Sprzedaz ---
    // Wzory sa wspoldzielone przez faze sprzedazy i faze zapisow, zeby zapis powiazany
    // z pozycja zamowienia dotyczyl tego samego kursu i tego samego uzytkownika.

    public const int ItemsPerOrder = 2;

    public int TotalOrderItems => Profile.Orders * ItemsPerOrder;

    public int CustomerOfOrder(int orderId) => (orderId - 1) % Profile.Customers + 1;

    public int BuyerProfileOfOrder(int orderId) => (orderId - 1) % Profile.Customers + 1;

    public static int OrderOfOrderItem(int orderItemId) => (orderItemId - 1) / ItemsPerOrder + 1;

    public int CourseOfOrderItem(int orderItemId) =>
        (int)((long)orderItemId * 7919 % Profile.Courses) + 1;

    /// <summary>
    /// Student dla zapisu z planu studiow. Co 97. zapis trafia do pierwszego procenta
    /// studentow - dzieki temu istnieja studenci z bardzo dluga historia, ktorzy ujawniaja
    /// zapytania bez paginacji.
    /// </summary>
    public int StudentOfEnrollment(int enrollmentId)
    {
        var students = Profile.Students;

        if (enrollmentId % 97 == 0)
        {
            var heavyPool = Math.Max(1, students / 100);
            return enrollmentId / 97 % heavyPool + 1;
        }

        return (int)((long)enrollmentId * 2_654_435_761L % students) + 1;
    }

    /// <summary>
    /// Kurs dla zapisu. Co 13. zapis celuje w kurs "goracy" (numer podzielny przez 50),
    /// co daje kilka kursow z dziesieciokrotnie wieksza liczba zapisow.
    /// </summary>
    public int CourseOfEnrollment(int enrollmentId)
    {
        var courses = Profile.Courses;

        if (enrollmentId % 13 == 0 && courses >= 50)
        {
            var hotCourseCount = courses / 50;
            return (enrollmentId / 13 % hotCourseCount + 1) * 50;
        }

        return (int)((long)enrollmentId * 7919 % courses) + 1;
    }
}
