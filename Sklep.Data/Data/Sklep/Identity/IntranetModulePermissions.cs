namespace Sklep.Data.Data.Sklep.Identity;

public static class IntranetModulePermissions
{
    public const string Workers = "workers";
    public const string Buyers = "buyers";
    public const string Orders = "orders";
    public const string OrderItems = "order-items";
    public const string Payments = "payments";
    public const string Enrollments = "enrollments";
    public const string Schedule = "schedule";
    public const string ScheduleHolidays = "schedule-holidays";
    public const string ScheduleStandardBlocks = "schedule-standard-blocks";
    public const string Rooms = "rooms";
    public const string SyllabusTemplate = "syllabus-template";

    private static readonly string[] AdminModules =
    [
        "subjects",
        "courses",
        "students",
        "student-groups",
        "course-groups",
        "course-delivery-forms",
        "delivery-modes",
        "universities",
        "field-of-studies",
        "study-languages",
        "study-types",
        "faculties",
        "specializations",
        "categories",
        "departments",
        "job-positions",
        "lecturer-titles",
        "lecturers",
        Workers,
        "users",
        Rooms,
        Schedule,
        ScheduleHolidays,
        ScheduleStandardBlocks,
        "semesters",
        "study-plans",
        "system-parameters",
        SyllabusTemplate,
        Buyers,
        Orders,
        OrderItems,
        Payments,
        Enrollments
    ];

    private static readonly string[] SalesModules =
    [
        Buyers,
        Orders,
        OrderItems,
        Payments,
        Enrollments
    ];

    private static readonly IReadOnlyDictionary<string, IReadOnlyCollection<string>> RoleModules =
        new Dictionary<string, IReadOnlyCollection<string>>(StringComparer.OrdinalIgnoreCase)
        {
            [RoleNames.Admin] = AdminModules,
            [RoleNames.BackofficeOperator] = SalesModules,
            [RoleNames.Kadry] = new[] { Workers }
        };

    public static bool RoleHasModule(string roleName, string moduleKey)
    {
        if (!RoleModules.TryGetValue(roleName, out var modules))
        {
            return false;
        }

        return modules.Contains(moduleKey, StringComparer.OrdinalIgnoreCase);
    }

    public static bool UserHasModule(IEnumerable<string> roleNames, string moduleKey)
    {
        return roleNames.Any(roleName => RoleHasModule(roleName, moduleKey));
    }

    public static IReadOnlyCollection<string> GetModulesForRoles(IEnumerable<string> roleNames)
    {
        var modules = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var roleName in roleNames)
        {
            if (!RoleModules.TryGetValue(roleName, out var roleModules))
            {
                continue;
            }

            foreach (var module in roleModules)
            {
                modules.Add(module);
            }
        }

        return modules.ToList();
    }
}
