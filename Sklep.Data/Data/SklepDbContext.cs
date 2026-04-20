using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data.Sklep;

namespace Sklep.Data.Data;

public class SklepDbContext : DbContext
{
    public SklepDbContext(DbContextOptions<SklepDbContext> options) : base(options)
    {
    }


    /*Microsoft.AspNetCore.Identity
     
             private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<ApplicationRole> _roleManager;

        public async Task<(JwtTokenViewModel?, ResultViewModel, UserForReactViewModel)> LogIn(LogInViewModel model)
        {
            var user = await _userManager.FindByNameAsync(model.Email);

            if (user != null && await _userManager.CheckPasswordAsync(user, model.Password))
            {
                var roles = await getRoles(user.Id);
                var token = await _jwtSvc.Instance.CreateToken(user, roles);
    }




            public async Task<bool> Register()
        {
            string login = "dfasdfasdfs";
            var role = TableResRole.User;
            var user = new ApplicationUser
            {
                Nickname = "Test2",
                UserName = login,
                Email = login,
                EmailConfirmed = true,
            };

            var result = await _userManager.CreateAsync(user, "Test1@");

            if (result.Succeeded)
            {
                var userDb = await _userManager.FindByNameAsync(login);

                if (userDb != null)
                {

                    if (!await _roleManager.RoleExistsAsync(role))
                        await _roleManager.CreateAsync(new ApplicationRole(role));

                    await _userManager.AddToRoleAsync(userDb, role);

                    return true;
                }
            }

            return false;
        }
     
     */

    public DbSet<Subject> Subjects => Set<Subject>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<CourseDeliveryForm> CourseDeliveryForms => Set<CourseDeliveryForm>();
    public DbSet<CourseDelivery> CourseDeliveries => Set<CourseDelivery>();
    public DbSet<CourseMeeting> CourseMeetings => Set<CourseMeeting>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Lecturer> Lecturers => Set<Lecturer>();
    public DbSet<Semester> Semesters => Set<Semester>();
    public DbSet<User> Users => Set<User>();
    public DbSet<BuyerProfile> BuyerProfiles => Set<BuyerProfile>();
    public DbSet<Address> Addresses => Set<Address>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Course>()
            .Property(course => course.Price)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Order>()
            .Property(order => order.SubtotalAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Order>()
            .Property(order => order.DiscountAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Order>()
            .Property(order => order.TotalAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<OrderItem>()
            .Property(orderItem => orderItem.UnitPrice)
            .HasPrecision(10, 2);

        modelBuilder.Entity<OrderItem>()
            .Property(orderItem => orderItem.LineTotal)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Payment>()
            .Property(payment => payment.Amount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Enrollment>()
            .Property(enrollment => enrollment.ProgressPercentage)
            .HasPrecision(5, 2);

        modelBuilder.Entity<User>()
            .HasIndex(user => user.UserName)
            .IsUnique();

        modelBuilder.Entity<User>()
            .HasIndex(user => user.Email)
            .IsUnique();

        modelBuilder.Entity<Order>()
            .HasIndex(order => order.OrderNumber)
            .IsUnique();

        modelBuilder.Entity<Subject>()
            .HasIndex(subject => subject.Code)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Course>()
            .HasIndex(course => course.Code)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseDeliveryForm>()
            .HasIndex(courseDeliveryForm => courseDeliveryForm.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Semester>()
            .HasIndex(semester => semester.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseDelivery>()
            .HasIndex(courseDelivery => new
            {
                courseDelivery.CourseId,
                courseDelivery.CourseDeliveryFormId,
                courseDelivery.SortOrder
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<User>()
            .HasOne(user => user.BuyerProfile)
            .WithOne(profile => profile.User)
            .HasForeignKey<BuyerProfile>(profile => profile.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Subject>()
            .HasOne(subject => subject.Category)
            .WithMany(category => category.Subjects)
            .HasForeignKey(subject => subject.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Course>()
            .HasOne(course => course.Subject)
            .WithMany(subject => subject.Courses)
            .HasForeignKey(course => course.SubjectId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Course>()
            .HasOne(course => course.Semester)
            .WithMany(semester => semester.Courses)
            .HasForeignKey(course => course.SemesterId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Course>()
            .HasOne(course => course.MainLecturer)
            .WithMany()
            .HasForeignKey(course => course.MainLecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDelivery>()
            .HasOne(courseDelivery => courseDelivery.Course)
            .WithMany(course => course.Deliveries)
            .HasForeignKey(courseDelivery => courseDelivery.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDelivery>()
            .HasOne(courseDelivery => courseDelivery.CourseDeliveryForm)
            .WithMany(courseDeliveryForm => courseDeliveryForm.CourseDeliveries)
            .HasForeignKey(courseDelivery => courseDelivery.CourseDeliveryFormId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDelivery>()
            .HasOne(courseDelivery => courseDelivery.Lecturer)
            .WithMany(lecturer => lecturer.CourseDeliveries)
            .HasForeignKey(courseDelivery => courseDelivery.LecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.Course)
            .WithMany(course => course.Meetings)
            .HasForeignKey(meeting => meeting.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.Lecturer)
            .WithMany(lecturer => lecturer.CourseMeetings)
            .HasForeignKey(meeting => meeting.LecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.RescheduledFromMeeting)
            .WithMany(meeting => meeting.RescheduledMeetings)
            .HasForeignKey(meeting => meeting.RescheduledFromMeetingId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Address>()
            .HasOne(address => address.User)
            .WithMany(user => user.Addresses)
            .HasForeignKey(address => address.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Address>()
            .HasOne(address => address.BuyerProfile)
            .WithMany(profile => profile.Addresses)
            .HasForeignKey(address => address.BuyerProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Order>()
            .HasOne(order => order.User)
            .WithMany(user => user.Orders)
            .HasForeignKey(order => order.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Order>()
            .HasOne(order => order.BuyerProfile)
            .WithMany(profile => profile.Orders)
            .HasForeignKey(order => order.BuyerProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<OrderItem>()
            .HasOne(orderItem => orderItem.Order)
            .WithMany(order => order.OrderItems)
            .HasForeignKey(orderItem => orderItem.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<OrderItem>()
            .HasOne(orderItem => orderItem.Course)
            .WithMany(course => course.OrderItems)
            .HasForeignKey(orderItem => orderItem.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Payment>()
            .HasOne(payment => payment.Order)
            .WithMany(order => order.Payments)
            .HasForeignKey(payment => payment.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Enrollment>()
            .HasOne(enrollment => enrollment.User)
            .WithMany(user => user.Enrollments)
            .HasForeignKey(enrollment => enrollment.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Enrollment>()
            .HasOne(enrollment => enrollment.Course)
            .WithMany(course => course.Enrollments)
            .HasForeignKey(enrollment => enrollment.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Enrollment>()
            .HasOne(enrollment => enrollment.OrderItem)
            .WithMany(orderItem => orderItem.Enrollments)
            .HasForeignKey(enrollment => enrollment.OrderItemId)
            .OnDelete(DeleteBehavior.Restrict);

        base.OnModelCreating(modelBuilder);
    }
}
