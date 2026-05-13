namespace Sklep.Data.Data.Sklep.Identity
{
    public static class RoleNames
    {
        public const string Admin = "Admin";
        public const string Employee = "Employee";
        public const string Customer = "Customer";
        public const string Student = "Student";
        public const string Backoffice = Admin + "," + Employee;
    }
}
