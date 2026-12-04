using System.Data;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Course;
using Sklep.Models.DTO.Orders;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Orders;

namespace Sklep.Infrastructure.Repositories;

public class OrderRepository : BaseRepository, IOrderRepository
{
    private readonly ICourseGroupAssignmentService _courseGroupAssignmentService;
    private readonly IOrderFulfillmentService _orderFulfillmentService;

    public OrderRepository(
        SklepDbContext context,
        ICourseGroupAssignmentService courseGroupAssignmentService,
        IOrderFulfillmentService orderFulfillmentService) : base(context)
    {
        _courseGroupAssignmentService = courseGroupAssignmentService;
        _orderFulfillmentService = orderFulfillmentService;
    }

    public async Task<PagedResult<OrderListItemDto>> GetOrderListAsync(OrderListQuery query)
    {
        query.Normalize();

        var filtered = ApplyOrderListFilters(Context.Orders.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var pageOrders = await ApplyOrderListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(order => new
            {
                order.Id,
                order.OrderNumber,
                order.BuyerProfileId,
                BuyerFirstName = order.BuyerProfile == null ? null : order.BuyerProfile.FirstName,
                BuyerMiddleName = order.BuyerProfile == null ? null : order.BuyerProfile.MiddleName,
                BuyerLastName = order.BuyerProfile == null ? null : order.BuyerProfile.LastName,
                BuyerContactEmail = order.BuyerProfile == null ? null : order.BuyerProfile.ContactEmail,
                UserEmail = order.User == null ? null : order.User.Email,
                order.Status,
                order.Currency,
                order.TotalAmount,
                order.OrderedAt,
                ItemCount = order.OrderItems.Count(item => !item.IsDeleted),
                LatestPayment = order.Payments
                    .Where(payment => !payment.IsDeleted)
                    .OrderByDescending(payment => payment.Id)
                    .Select(payment => new
                    {
                        payment.Provider,
                        payment.Status
                    })
                    .FirstOrDefault()
            })
            .ToListAsync();

        var items = pageOrders
            .Select(order => new OrderListItemDto
            {
                Id = order.Id,
                OrderNumber = order.OrderNumber,
                BuyerProfileId = order.BuyerProfileId,
                BuyerFullName = BuildBuyerFullName(
                    order.BuyerFirstName,
                    order.BuyerMiddleName,
                    order.BuyerLastName),
                BuyerEmail = order.UserEmail ?? order.BuyerContactEmail ?? string.Empty,
                Status = (int)order.Status,
                StatusLabel = GetOrderStatusLabel(order.Status),
                Currency = order.Currency,
                TotalAmount = order.TotalAmount,
                OrderedAt = order.OrderedAt,
                ItemCount = order.ItemCount,
                PaymentProvider = order.LatestPayment?.Provider ?? string.Empty,
                PaymentStatus = order.LatestPayment is null ? (int)PaymentStatus.Pending : (int)order.LatestPayment.Status,
                PaymentStatusLabel = GetPaymentStatusLabel(order.LatestPayment?.Status ?? PaymentStatus.Pending)
            })
            .ToList();

        return PagedResult<OrderListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private static IQueryable<Order> ApplyOrderListFilters(IQueryable<Order> orders, OrderListQuery query)
    {
        if (query.Status is int status)
        {
            var orderStatus = (OrderStatus)status;
            orders = orders.Where(order => order.Status == orderStatus);
        }

        if (query.BuyerProfileId is int buyerProfileId && buyerProfileId > 0)
        {
            orders = orders.Where(order => order.BuyerProfileId == buyerProfileId);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return orders;
        }

        var matchingStatuses = Enum.GetValues<OrderStatus>()
            .Where(status => GetOrderStatusLabel(status).StartsWith(search, StringComparison.OrdinalIgnoreCase))
            .ToArray();
        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return orders.Where(order =>
                order.OrderNumber.StartsWith(search) ||
                matchingStatuses.Contains(order.Status) ||
                (order.User != null && order.User.Email != null && order.User.Email.StartsWith(search)) ||
                (order.BuyerProfile != null && order.BuyerProfile.ContactEmail.StartsWith(search)) ||
                (order.BuyerProfile != null &&
                    ((order.BuyerProfile.FirstName.StartsWith(firstToken) && order.BuyerProfile.LastName.StartsWith(lastToken)) ||
                     (order.BuyerProfile.FirstName.StartsWith(lastToken) && order.BuyerProfile.LastName.StartsWith(firstToken)))));
        }

        return orders.Where(order =>
            order.OrderNumber.StartsWith(search) ||
            matchingStatuses.Contains(order.Status) ||
            (order.User != null && order.User.Email != null && order.User.Email.StartsWith(search)) ||
            (order.BuyerProfile != null && (
                order.BuyerProfile.LastName.StartsWith(search) ||
                order.BuyerProfile.FirstName.StartsWith(search) ||
                order.BuyerProfile.ContactEmail.StartsWith(search))));
    }

    private static IQueryable<Order> ApplyOrderListSort(IQueryable<Order> orders, OrderListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "ordernumber" => descending
                ? orders.OrderByDescending(order => order.OrderNumber)
                : orders.OrderBy(order => order.OrderNumber),
            "buyerfullname" => descending
                ? orders
                    .OrderByDescending(order => order.BuyerProfile == null ? string.Empty : order.BuyerProfile.LastName)
                    .ThenByDescending(order => order.BuyerProfile == null ? string.Empty : order.BuyerProfile.FirstName)
                : orders
                    .OrderBy(order => order.BuyerProfile == null ? string.Empty : order.BuyerProfile.LastName)
                    .ThenBy(order => order.BuyerProfile == null ? string.Empty : order.BuyerProfile.FirstName),
            "statuslabel" => descending
                ? orders.OrderByDescending(order => order.Status)
                : orders.OrderBy(order => order.Status),
            "orderedat" => descending
                ? orders.OrderByDescending(order => order.OrderedAt)
                : orders.OrderBy(order => order.OrderedAt),
            "totalamount" => descending
                ? orders.OrderByDescending(order => order.TotalAmount)
                : orders.OrderBy(order => order.TotalAmount),
            _ => descending
                ? orders.OrderByDescending(order => order.Id)
                : orders.OrderBy(order => order.Id)
        };
    }

    public async Task<OrderFormDto?> GetOrderFormByIdAsync(int id)
    {
        var order = await Context.Orders
            .AsNoTracking()
            .Where(order => order.Id == id)
            .Select(order => new
            {
                order.Id,
                order.OrderNumber,
                order.UserId,
                order.BuyerProfileId,
                BuyerFirstName = order.BuyerProfile == null ? null : order.BuyerProfile.FirstName,
                BuyerMiddleName = order.BuyerProfile == null ? null : order.BuyerProfile.MiddleName,
                BuyerLastName = order.BuyerProfile == null ? null : order.BuyerProfile.LastName,
                BuyerContactEmail = order.BuyerProfile == null ? null : order.BuyerProfile.ContactEmail,
                UserEmail = order.User == null ? null : order.User.Email,
                order.Status,
                order.Currency,
                order.SubtotalAmount,
                order.DiscountAmount,
                order.TotalAmount,
                order.OrderedAt,
                order.PaidAt,
                PaymentCount = order.Payments.Count(payment => !payment.IsDeleted),
                LatestPayment = order.Payments
                    .Where(payment => !payment.IsDeleted)
                    .OrderByDescending(payment => payment.Id)
                    .Select(payment => new
                    {
                        payment.Provider,
                        PaymentSessionId = payment.ProviderPaymentId,
                        payment.Status
                    })
                    .FirstOrDefault(),
                Items = order.OrderItems
                    .Where(item => !item.IsDeleted)
                    .OrderBy(item => item.Id)
                    .Select(item => new OrderItemFormDto
                    {
                        Id = item.Id,
                        CourseId = item.CourseId,
                        CourseCode = item.CourseCodeSnapshot,
                        CourseTitle = item.CourseTitleSnapshot,
                        SemesterName = item.SemesterNameSnapshot,
                        LecturerFullName = item.LecturerSnapshot,
                        Quantity = item.Quantity,
                        UnitPrice = item.UnitPrice,
                        LineTotal = item.LineTotal,
                        EnrollmentCount = item.Enrollments.Count(enrollment => !enrollment.IsDeleted)
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (order is null)
        {
            return null;
        }

        return new OrderFormDto
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            UserId = order.UserId,
            BuyerProfileId = order.BuyerProfileId,
            BuyerFullName = BuildBuyerFullName(
                order.BuyerFirstName,
                order.BuyerMiddleName,
                order.BuyerLastName),
            BuyerEmail = order.UserEmail ?? order.BuyerContactEmail ?? string.Empty,
            Status = (int)order.Status,
            StatusLabel = GetOrderStatusLabel(order.Status),
            Currency = order.Currency,
            SubtotalAmount = order.SubtotalAmount,
            DiscountAmount = order.DiscountAmount,
            TotalAmount = order.TotalAmount,
            OrderedAt = order.OrderedAt,
            PaidAt = order.PaidAt,
            PaymentCount = order.PaymentCount,
            PaymentProvider = order.LatestPayment?.Provider ?? string.Empty,
            PaymentSessionId = order.LatestPayment?.PaymentSessionId ?? string.Empty,
            PaymentStatus = order.LatestPayment is null ? (int)PaymentStatus.Pending : (int)order.LatestPayment.Status,
            PaymentStatusLabel = GetPaymentStatusLabel(order.LatestPayment?.Status ?? PaymentStatus.Pending),
            Items = order.Items
        };
    }

    public async Task<OrderFormDto?> GetOrderFormByOrderNumberAsync(string orderNumber)
    {
        if (string.IsNullOrWhiteSpace(orderNumber))
        {
            return null;
        }

        var normalizedOrderNumber = orderNumber.Trim();
        var order = await Context.Orders
            .AsNoTracking()
            .Where(order => order.OrderNumber == normalizedOrderNumber)
            .Select(order => new
            {
                order.Id,
                order.OrderNumber,
                order.UserId,
                order.BuyerProfileId,
                BuyerFirstName = order.BuyerProfile == null ? null : order.BuyerProfile.FirstName,
                BuyerMiddleName = order.BuyerProfile == null ? null : order.BuyerProfile.MiddleName,
                BuyerLastName = order.BuyerProfile == null ? null : order.BuyerProfile.LastName,
                BuyerContactEmail = order.BuyerProfile == null ? null : order.BuyerProfile.ContactEmail,
                UserEmail = order.User == null ? null : order.User.Email,
                order.Status,
                order.Currency,
                order.SubtotalAmount,
                order.DiscountAmount,
                order.TotalAmount,
                order.OrderedAt,
                order.PaidAt,
                PaymentCount = order.Payments.Count(payment => !payment.IsDeleted),
                LatestPayment = order.Payments
                    .Where(payment => !payment.IsDeleted)
                    .OrderByDescending(payment => payment.Id)
                    .Select(payment => new
                    {
                        payment.Provider,
                        PaymentSessionId = payment.ProviderPaymentId,
                        payment.Status
                    })
                    .FirstOrDefault(),
                Items = order.OrderItems
                    .Where(item => !item.IsDeleted)
                    .OrderBy(item => item.Id)
                    .Select(item => new OrderItemFormDto
                    {
                        Id = item.Id,
                        CourseId = item.CourseId,
                        CourseCode = item.CourseCodeSnapshot,
                        CourseTitle = item.CourseTitleSnapshot,
                        SemesterName = item.SemesterNameSnapshot,
                        LecturerFullName = item.LecturerSnapshot,
                        Quantity = item.Quantity,
                        UnitPrice = item.UnitPrice,
                        LineTotal = item.LineTotal,
                        EnrollmentCount = item.Enrollments.Count(enrollment => !enrollment.IsDeleted)
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (order is null)
        {
            return null;
        }

        return new OrderFormDto
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            UserId = order.UserId,
            BuyerProfileId = order.BuyerProfileId,
            BuyerFullName = BuildBuyerFullName(
                order.BuyerFirstName,
                order.BuyerMiddleName,
                order.BuyerLastName),
            BuyerEmail = order.UserEmail ?? order.BuyerContactEmail ?? string.Empty,
            Status = (int)order.Status,
            StatusLabel = GetOrderStatusLabel(order.Status),
            Currency = order.Currency,
            SubtotalAmount = order.SubtotalAmount,
            DiscountAmount = order.DiscountAmount,
            TotalAmount = order.TotalAmount,
            OrderedAt = order.OrderedAt,
            PaidAt = order.PaidAt,
            PaymentCount = order.PaymentCount,
            PaymentProvider = order.LatestPayment?.Provider ?? string.Empty,
            PaymentSessionId = order.LatestPayment?.PaymentSessionId ?? string.Empty,
            PaymentStatus = order.LatestPayment is null ? (int)PaymentStatus.Pending : (int)order.LatestPayment.Status,
            PaymentStatusLabel = GetPaymentStatusLabel(order.LatestPayment?.Status ?? PaymentStatus.Pending),
            Items = order.Items
        };
    }

    public async Task<bool> UpdateLatestPaymentIdentifiersAsync(
        int orderId,
        string providerPaymentId,
        string transactionReference)
    {
        if (string.IsNullOrWhiteSpace(providerPaymentId))
        {
            throw new InvalidOperationException("Identyfikator platnosci nie moze byc pusty.");
        }

        var order = await Context.Orders
            .Include(item => item.Payments.Where(payment => !payment.IsDeleted))
            .FirstOrDefaultAsync(item => item.Id == orderId);

        if (order is null)
        {
            return false;
        }

        var payment = order.Payments
            .Where(item => !item.IsDeleted)
            .OrderByDescending(item => item.Id)
            .FirstOrDefault();

        if (payment is null)
        {
            return false;
        }

        payment.ProviderPaymentId = providerPaymentId.Trim();
        payment.TransactionReference = string.IsNullOrWhiteSpace(transactionReference)
            ? payment.TransactionReference
            : transactionReference.Trim();

        await Context.SaveChangesAsync();
        return true;
    }

    public async Task<PagedResult<CoursePickerDto>> GetCoursePickerItemsForOrderAsync(OrderCoursePickerListQuery query)
    {
        query.Normalize();

        var buyer = await Context.BuyerProfiles
            .AsNoTracking()
            .Where(item => item.Id == query.BuyerProfileId && !item.IsDeleted)
            .Select(item => new { item.Id, item.UserId })
            .FirstOrDefaultAsync();

        if (buyer is null)
        {
            throw new InvalidOperationException("Wybrany kupujacy nie istnieje.");
        }

        var excludedOrderId = query.ExcludedOrderId;
        var excludedCourseIds = query.ExcludedCourseIds
            .Where(id => id > 0)
            .Distinct()
            .ToHashSet();

        var blockedFromOrders = await LoadBlockedCourseIdsFromBuyerOrdersAsync(buyer.Id, excludedOrderId);
        var blockedFromEnrollments = await LoadBlockedCourseIdsFromBuyerEnrollmentsAsync(buyer.UserId, excludedOrderId);
        var currentOrderCourseIds = excludedOrderId.HasValue
            ? await LoadCurrentOrderCourseIdsAsync(excludedOrderId.Value)
            : new HashSet<int>();

        var blockedCourseIds = blockedFromOrders
            .Concat(blockedFromEnrollments)
            .ToHashSet();

        var courses = BuildOrderCoursePickerCandidatesQuery(query.Search);
        var eligibleCourses = courses.Where(course =>
            currentOrderCourseIds.Contains(course.Id) ||
            (!blockedCourseIds.Contains(course.Id) && !excludedCourseIds.Contains(course.Id)));

        var pageRows = await LoadAvailableOrderCoursePickerPageAsync(
            eligibleCourses,
            currentOrderCourseIds,
            excludedOrderId,
            query.Skip,
            query.PageSize);
        var totalCount = await eligibleCourses.CountAsync();

        var items = pageRows
            .Select(MapOrderCoursePickerProjection)
            .ToList();

        return PagedResult<CoursePickerDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private IQueryable<Course> BuildOrderCoursePickerCandidatesQuery(string? searchText)
    {
        var courses = Context.Courses
            .AsNoTracking()
            .Where(course =>
                !course.IsDeleted &&
                course.IsActive &&
                course.Status != CourseStatus.Archived &&
                course.Status != CourseStatus.Cancelled);

        var search = searchText?.Trim() ?? string.Empty;
        if (search.Length >= 3)
        {
            courses = courses.Where(course =>
                course.Code.StartsWith(search) ||
                (course.Subject != null &&
                 (course.Subject.Code.StartsWith(search) || course.Subject.Title.StartsWith(search))) ||
                (course.Semester != null && course.Semester.Name.StartsWith(search)));
        }

        return courses;
    }

    private async Task<HashSet<int>> LoadBlockedCourseIdsFromBuyerOrdersAsync(int buyerProfileId, int? excludedOrderId)
    {
        var orderItems = Context.OrderItems.AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.Order != null &&
                !item.Order.IsDeleted &&
                item.Order.BuyerProfileId == buyerProfileId &&
                (item.Order.Status == OrderStatus.Paid || item.Order.Status == OrderStatus.Completed));

        if (excludedOrderId.HasValue)
        {
            orderItems = orderItems.Where(item => item.OrderId != excludedOrderId.Value);
        }

        var courseIds = await orderItems
            .Select(item => item.CourseId)
            .Distinct()
            .ToListAsync();

        return courseIds.ToHashSet();
    }

    private async Task<HashSet<int>> LoadBlockedCourseIdsFromBuyerEnrollmentsAsync(string buyerUserId, int? excludedOrderId)
    {
        var enrollments = Context.Enrollments
            .AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.UserId == buyerUserId &&
                (item.Status == EnrollmentStatus.Active ||
                 item.Status == EnrollmentStatus.Completed ||
                 item.Status == EnrollmentStatus.Blocked));

        if (excludedOrderId.HasValue)
        {
            enrollments = enrollments.Where(item =>
                item.OrderItem == null ||
                item.OrderItem.OrderId != excludedOrderId.Value);
        }

        var courseIds = await enrollments
            .Select(item => item.CourseId)
            .Distinct()
            .ToListAsync();

        return courseIds.ToHashSet();
    }

    private async Task<HashSet<int>> LoadCurrentOrderCourseIdsAsync(int orderId)
    {
        var courseIds = await Context.OrderItems
            .AsNoTracking()
            .Where(item => item.OrderId == orderId && !item.IsDeleted)
            .Select(item => item.CourseId)
            .Distinct()
            .ToListAsync();

        return courseIds.ToHashSet();
    }

    private async Task<Dictionary<int, int>> GetOccupiedSeatsByCourseIdsAsync(
        IReadOnlyCollection<int> courseIds,
        int? excludedOrderId)
    {
        if (courseIds.Count == 0)
        {
            return new Dictionary<int, int>();
        }

        var occupiedSeatsQuery = Context.OrderItems
            .AsNoTracking()
            .Where(item =>
                courseIds.Contains(item.CourseId) &&
                !item.IsDeleted &&
                item.Order != null &&
                !item.Order.IsDeleted &&
                (item.Order.Status == OrderStatus.Paid || item.Order.Status == OrderStatus.Completed));

        if (excludedOrderId.HasValue)
        {
            occupiedSeatsQuery = occupiedSeatsQuery
                .Where(item => item.OrderId != excludedOrderId.Value);
        }

        return await occupiedSeatsQuery
            .GroupBy(item => item.CourseId)
            .Select(group => new
            {
                CourseId = group.Key,
                OccupiedSeats = group.Sum(item => item.Quantity)
            })
            .ToDictionaryAsync(item => item.CourseId, item => item.OccupiedSeats);
    }

    private async Task<List<OrderCoursePickerProjection>> LoadAvailableOrderCoursePickerPageAsync(
        IQueryable<Course> eligibleCourses,
        HashSet<int> currentOrderCourseIds,
        int? excludedOrderId,
        int skipAvailable,
        int pageSize)
    {
        const int batchSize = 120;
        const int maxScannedCourses = 5000;

        var results = new List<OrderCoursePickerProjection>(pageSize);
        var availableSkipped = 0;
        var rawOffset = 0;
        var scannedCourses = 0;

        while (results.Count < pageSize && scannedCourses < maxScannedCourses)
        {
            var batch = await eligibleCourses
                .OrderByDescending(course => course.Id)
                .Skip(rawOffset)
                .Take(batchSize)
                .Select(course => new OrderCoursePickerProjection
                {
                    Id = course.Id,
                    Code = course.Code,
                    SubjectCode = course.Subject == null ? string.Empty : course.Subject.Code,
                    SubjectTitle = course.Subject == null ? string.Empty : course.Subject.Title,
                    SemesterName = course.Semester == null ? string.Empty : course.Semester.Name,
                    MainLecturerTitleName = course.MainLecturer == null
                        ? null
                        : course.MainLecturer.LecturerTitle == null
                            ? null
                            : course.MainLecturer.LecturerTitle.Name,
                    MainLecturerFirstName = course.MainLecturer == null ? null : course.MainLecturer.FirstName,
                    MainLecturerLastName = course.MainLecturer == null ? null : course.MainLecturer.LastName,
                    Price = course.Price,
                    Capacity = course.Capacity,
                    IsActive = course.IsActive,
                    Status = course.Status
                })
                .ToListAsync();

            if (batch.Count == 0)
            {
                break;
            }

            rawOffset += batch.Count;
            scannedCourses += batch.Count;

            var occupiedSeats = await GetOccupiedSeatsByCourseIdsAsync(
                batch.Select(course => course.Id).ToList(),
                excludedOrderId);

            foreach (var course in batch)
            {
                course.OccupiedSeats = occupiedSeats.GetValueOrDefault(course.Id);
                var isCurrentOrderCourse = currentOrderCourseIds.Contains(course.Id);
                var hasAvailableSeats = course.Capacity - course.OccupiedSeats > 0;

                if (!isCurrentOrderCourse && !hasAvailableSeats)
                {
                    continue;
                }

                if (availableSkipped < skipAvailable)
                {
                    availableSkipped++;
                    continue;
                }

                results.Add(course);
                if (results.Count >= pageSize)
                {
                    break;
                }
            }
        }

        return results;
    }

    private static CoursePickerDto MapOrderCoursePickerProjection(OrderCoursePickerProjection course)
    {
        var availableSeats = Math.Max(course.Capacity - course.OccupiedSeats, 0);
        var isAvailableForOrder =
            course.IsActive &&
            course.Status != CourseStatus.Archived &&
            course.Status != CourseStatus.Cancelled &&
            availableSeats > 0;

        return new CoursePickerDto
        {
            Id = course.Id,
            Code = course.Code,
            SubjectCode = course.SubjectCode,
            SubjectTitle = course.SubjectTitle,
            SemesterName = course.SemesterName,
            MainLecturerFullName = BuildLecturerFullName(
                course.MainLecturerTitleName,
                course.MainLecturerFirstName,
                course.MainLecturerLastName),
            Price = course.Price,
            AvailableSeats = availableSeats,
            IsAvailableForOrder = isAvailableForOrder,
            Status = (int)course.Status,
            StatusLabel = GetCourseStatusLabel(course.Status)
        };
    }

    private sealed class OrderCoursePickerProjection
    {
        public int Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string SubjectCode { get; init; } = string.Empty;
        public string SubjectTitle { get; init; } = string.Empty;
        public string SemesterName { get; init; } = string.Empty;
        public string? MainLecturerTitleName { get; init; }
        public string? MainLecturerFirstName { get; init; }
        public string? MainLecturerLastName { get; init; }
        public decimal Price { get; init; }
        public int Capacity { get; init; }
        public int OccupiedSeats { get; set; }
        public bool IsActive { get; init; }
        public CourseStatus Status { get; init; }
    }

    public async Task<OrderFormDto> CreateOrderAsync(CreateOrderRequest request)
    {
        var status = GetValidatedOrderStatus(request.Status);

        await using var transaction = await Context.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        var buyer = await GetBuyerOrThrow(request.BuyerProfileId);
        var preparedItems = await BuildOrderItems(request.Items);

        await EnsureBuyerDoesNotOwnCoursesAsync(buyer, preparedItems);
        await EnsureCoursesHaveAvailableSeatsAsync(preparedItems);

        var subtotalAmount = preparedItems.Sum(item => item.LineTotal);
        var totalAmount = subtotalAmount - request.DiscountAmount;

        if (totalAmount < 0m)
        {
            throw new InvalidOperationException(
                "Rabat nie moze byc wiekszy niz suma pozycji zamowienia.");
        }

        var orderNumber = await GenerateOrderNumber();
        var currency = request.Currency.Trim().ToUpperInvariant();
        var order = new Order
        {
            OrderNumber = orderNumber,
            UserId = buyer.UserId,
            BuyerProfileId = buyer.Id,
            Status = status,
            Currency = currency,
            SubtotalAmount = subtotalAmount,
            DiscountAmount = request.DiscountAmount,
            TotalAmount = totalAmount,
            OrderedAt = request.OrderedAt,
            PaidAt = request.PaidAt,
            OrderItems = preparedItems
        };

        AddInitialPaymentIfRequested(order, request);

        Context.Orders.Add(order);
        await Context.SaveChangesAsync();

        var enrollmentIds = await EnsureEnrollmentsForOrderItemsAsync(order);
        await AssignCourseGroupMembersAsync(enrollmentIds);
        await _orderFulfillmentService.OnOrderPaidAsync(order.Id);
        await transaction.CommitAsync();

        return await GetOrderFormByIdAsync(order.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanego zamowienia.");
    }

    public async Task<OrderFormDto?> UpdateOrderAsync(UpdateOrderRequest request)
    {
        var status = GetValidatedOrderStatus(request.Status);

        await using var transaction = await Context.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        var order = await Context.Orders
            .Include(item => item.OrderItems)
                .ThenInclude(orderItem => orderItem.Enrollments)
            .Include(item => item.Payments)
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (order is null)
        {
            return null;
        }

        if (order.Payments.Any(payment => !payment.IsDeleted) && !request.ForceEdit)
        {
            throw new InvalidOperationException(
                "Nie mozna edytowac danych zamowienia, ktore posiada platnosci. Zmien tylko status.");
        }

        var buyer = await GetBuyerOrThrow(request.BuyerProfileId);
        var preparedItems = await BuildOrderItems(request.Items);
        var activeOrderItems = order.OrderItems.Where(item => !item.IsDeleted).ToList();

        EnsureLockedEnrollmentsRemainAttached(order, buyer.Id, preparedItems, activeOrderItems);

        await EnsureBuyerDoesNotOwnCoursesAsync(buyer, preparedItems, order.Id);
        await EnsureCoursesHaveAvailableSeatsAsync(preparedItems, order.Id);

        var subtotalAmount = preparedItems.Sum(item => item.LineTotal);
        var totalAmount = subtotalAmount - request.DiscountAmount;

        if (totalAmount < 0m)
        {
            throw new InvalidOperationException(
                "Rabat nie moze byc wiekszy niz suma pozycji zamowienia.");
        }

        foreach (var item in order.OrderItems.Where(item => !item.IsDeleted))
        {
            item.IsDeleted = true;
        }

        order.UserId = buyer.UserId;
        order.BuyerProfileId = buyer.Id;
        order.Status = status;
        order.Currency = request.Currency.Trim().ToUpperInvariant();
        order.SubtotalAmount = subtotalAmount;
        order.DiscountAmount = request.DiscountAmount;
        order.TotalAmount = totalAmount;
        order.OrderedAt = request.OrderedAt;
        order.PaidAt = request.PaidAt;

        foreach (var item in preparedItems)
        {
            order.OrderItems.Add(item);
        }

        await Context.SaveChangesAsync();

        var enrollmentIds = await EnsureEnrollmentsForOrderItemsAsync(order);
        await AssignCourseGroupMembersAsync(enrollmentIds);
        await _orderFulfillmentService.OnOrderPaidAsync(order.Id);
        await transaction.CommitAsync();

        return await GetOrderFormByIdAsync(order.Id);
    }

    public async Task<OrderFormDto?> UpdateOrderStatusAsync(UpdateOrderStatusRequest request)
    {
        var status = GetValidatedOrderStatus(request.Status);

        await using var transaction = await Context.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        var order = await Context.Orders
            .Include(item => item.OrderItems.Where(orderItem => !orderItem.IsDeleted))
            .Include(item => item.Payments.Where(payment => !payment.IsDeleted))
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (order is null)
        {
            return null;
        }

        if (IsSeatOccupyingStatus(status))
        {
            var buyer = await GetBuyerOrThrow(order.BuyerProfileId);
            var activeOrderItems = order.OrderItems.ToList();

            await EnsureBuyerDoesNotOwnCoursesAsync(buyer, activeOrderItems, order.Id);
            await EnsureCoursesHaveAvailableSeatsAsync(activeOrderItems, order.Id);
        }

        order.Status = status;
        order.PaidAt = request.PaidAt;

        if (IsSeatOccupyingStatus(status))
        {
            MarkLatestPaymentAsSucceeded(order, request.PaidAt);
        }

        await Context.SaveChangesAsync();

        var enrollmentIds = await EnsureEnrollmentsForOrderItemsAsync(order);
        await AssignCourseGroupMembersAsync(enrollmentIds);
        await _orderFulfillmentService.OnOrderPaidAsync(order.Id);
        await transaction.CommitAsync();

        return await GetOrderFormByIdAsync(order.Id);
    }

    public async Task<bool> MarkLatestPaymentAsSucceededAsync(int orderId, DateTime? paidAt = null)
    {
        var order = await Context.Orders
            .Include(item => item.Payments.Where(payment => !payment.IsDeleted))
            .FirstOrDefaultAsync(item => item.Id == orderId);

        if (order is null)
        {
            return false;
        }

        if (!MarkLatestPaymentAsSucceeded(order, paidAt))
        {
            return false;
        }

        await Context.SaveChangesAsync();
        return true;
    }

    public async Task DeleteOrderAsync(int id)
    {
        var order = await Context.Orders
            .Include(item => item.OrderItems)
                .ThenInclude(orderItem => orderItem.Enrollments)
            .Include(item => item.Payments)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (order is null)
        {
            return;
        }

        if (order.Payments.Any(payment => !payment.IsDeleted))
        {
            throw new InvalidOperationException("Nie mozna usunac zamowienia, ktore posiada platnosci.");
        }

        if (order.OrderItems.Any(item => item.Enrollments.Any(enrollment => !enrollment.IsDeleted)))
        {
            throw new InvalidOperationException("Nie mozna usunac zamowienia, ktore posiada aktywne zapisy.");
        }

        order.IsDeleted = true;

        foreach (var item in order.OrderItems.Where(item => !item.IsDeleted))
        {
            item.IsDeleted = true;
        }

        await Context.SaveChangesAsync();
    }

    private async Task<BuyerProfile> GetBuyerOrThrow(int buyerProfileId)
    {
        var buyer = await Context.BuyerProfiles
            .Include(item => item.User)
            .FirstOrDefaultAsync(item => item.Id == buyerProfileId && !item.IsDeleted);

        if (buyer is null || buyer.User is null || buyer.User.IsDeleted)
        {
            throw new InvalidOperationException("Wybrany kupujacy nie istnieje.");
        }

        return buyer;
    }

    private async Task<List<OrderItem>> BuildOrderItems(IList<OrderItemRequest> requests)
    {
        if (requests.Count == 0)
        {
            throw new InvalidOperationException("Dodaj przynajmniej jeden kurs do zamowienia.");
        }

        if (requests.Any(item => item.Quantity != 1))
        {
            throw new InvalidOperationException("Kazdy kurs mozna kupic tylko w ilosci 1.");
        }

        if (requests.Select(item => item.CourseId).Distinct().Count() != requests.Count)
        {
            throw new InvalidOperationException("Ten sam kurs moze wystapic w zamowieniu tylko raz.");
        }

        var courseIds = requests.Select(item => item.CourseId).Distinct().ToList();
        var courses = await Context.Courses
            .Include(course => course.Subject)
            .Include(course => course.Semester)
            .Include(course => course.DefaultDeliveryMode)
            .Include(course => course.Deliveries.Where(item => !item.IsDeleted))
                .ThenInclude(delivery => delivery.Lecturers.Where(item => !item.IsDeleted))
                    .ThenInclude(deliveryLecturer => deliveryLecturer.Lecturer)
                        .ThenInclude(lecturer => lecturer!.LecturerTitle)
            .Where(course => courseIds.Contains(course.Id) && !course.IsDeleted)
            .ToDictionaryAsync(course => course.Id);

        var items = new List<OrderItem>();

        foreach (var request in requests)
        {
            if (!courses.TryGetValue(request.CourseId, out var course) ||
                course.Subject is null ||
                course.Subject.IsDeleted ||
                course.Semester is null ||
                course.Semester.IsDeleted)
            {
                throw new InvalidOperationException(
                    "Jedna z wybranych pozycji odnosi sie do nieistniejacego kursu.");
            }

            if (!course.IsActive ||
                course.Status == CourseStatus.Cancelled ||
                course.Status == CourseStatus.Archived)
            {
                throw new InvalidOperationException(
                    "Jedna z wybranych pozycji odnosi sie do nieaktywnego kursu.");
            }

            var lineTotal = course.Price * request.Quantity;

            items.Add(new OrderItem
            {
                CourseId = course.Id,
                Quantity = request.Quantity,
                UnitPrice = course.Price,
                LineTotal = lineTotal,
                CourseCodeSnapshot = course.Subject.Code,
                CourseTitleSnapshot = course.Subject.Title,
                SemesterNameSnapshot = course.Semester.Name,
                LecturerSnapshot = BuildLecturerSnapshot(course),
                DeliveryModeSnapshot = course.DefaultDeliveryMode?.Name ?? string.Empty,
                StartDateSnapshot = course.StartDate,
                EndDateSnapshot = course.EndDate
            });
        }

        return items;
    }

    private async Task<List<int>> EnsureEnrollmentsForOrderItemsAsync(Order order)
    {
        if (!IsSeatOccupyingStatus(order.Status))
        {
            return new List<int>();
        }

        var activeItems = order.OrderItems
            .Where(item => !item.IsDeleted)
            .ToList();

        if (activeItems.Count == 0)
        {
            return new List<int>();
        }

        var orderItemIds = activeItems.Select(item => item.Id).ToList();
        var existingEnrollments = await Context.Enrollments
            .IgnoreQueryFilters()
            .Where(enrollment =>
                enrollment.OrderItemId != null &&
                orderItemIds.Contains(enrollment.OrderItemId.Value))
            .ToListAsync();

        var existingByOrderItemId = existingEnrollments
            .Where(enrollment => enrollment.OrderItemId.HasValue)
            .GroupBy(enrollment => enrollment.OrderItemId!.Value)
            .ToDictionary(group => group.Key, group => group.First());

        var touchedEnrollments = new List<Enrollment>();

        foreach (var item in activeItems)
        {
            if (existingByOrderItemId.TryGetValue(item.Id, out var existingEnrollment))
            {
                existingEnrollment.UserId = order.UserId;
                existingEnrollment.CourseId = item.CourseId;
                existingEnrollment.OrderItemId = item.Id;
                existingEnrollment.IsDeleted = false;

                if (existingEnrollment.Status is not EnrollmentStatus.Completed)
                {
                    existingEnrollment.Status = EnrollmentStatus.Active;
                    existingEnrollment.ActivatedAt = order.PaidAt ?? DateTime.UtcNow;
                }

                touchedEnrollments.Add(existingEnrollment);
                continue;
            }

            var enrollment = new Enrollment
            {
                UserId = order.UserId,
                CourseId = item.CourseId,
                OrderItemId = item.Id,
                Source = EnrollmentSource.Purchased,
                Status = EnrollmentStatus.Active,
                ActivatedAt = order.PaidAt ?? DateTime.UtcNow
            };

            Context.Enrollments.Add(enrollment);
            touchedEnrollments.Add(enrollment);
        }

        await Context.SaveChangesAsync();

        return touchedEnrollments
            .Select(enrollment => enrollment.Id)
            .Distinct()
            .ToList();
    }

    private async Task AssignCourseGroupMembersAsync(IEnumerable<int> enrollmentIds)
    {
        foreach (var enrollmentId in enrollmentIds.Where(id => id > 0).Distinct())
        {
            await _courseGroupAssignmentService.AssignEnrollmentToCourseGroupAsync(enrollmentId);
        }
    }

    private async Task EnsureBuyerDoesNotOwnCoursesAsync(
        BuyerProfile buyer,
        IReadOnlyCollection<OrderItem> orderItems,
        int? excludedOrderId = null)
    {
        var courseIds = orderItems
            .Select(item => item.CourseId)
            .Distinct()
            .ToList();

        var purchasedCourseId = await Context.OrderItems
            .Where(item =>
                courseIds.Contains(item.CourseId) &&
                !item.IsDeleted &&
                item.Order != null &&
                !item.Order.IsDeleted &&
                item.Order.BuyerProfileId == buyer.Id &&
                (item.Order.Status == OrderStatus.Paid || item.Order.Status == OrderStatus.Completed) &&
                (!excludedOrderId.HasValue || item.OrderId != excludedOrderId.Value))
            .Select(item => item.CourseId)
            .FirstOrDefaultAsync();

        if (purchasedCourseId > 0)
        {
            throw new InvalidOperationException(
                $"Kupujacy ma juz kupiony kurs {BuildCourseDisplayName(orderItems, purchasedCourseId)}.");
        }

        var enrolledCourseId = await Context.Enrollments
            .Where(item =>
                courseIds.Contains(item.CourseId) &&
                !item.IsDeleted &&
                item.UserId == buyer.UserId &&
                (item.Status == EnrollmentStatus.Active ||
                 item.Status == EnrollmentStatus.Completed ||
                 item.Status == EnrollmentStatus.Blocked) &&
                (!excludedOrderId.HasValue ||
                 item.OrderItem == null ||
                 item.OrderItem.OrderId != excludedOrderId.Value))
            .Select(item => item.CourseId)
            .FirstOrDefaultAsync();

        if (enrolledCourseId > 0)
        {
            throw new InvalidOperationException(
                $"Kupujacy ma juz kupiony kurs {BuildCourseDisplayName(orderItems, enrolledCourseId)}.");
        }
    }

    private async Task EnsureCoursesHaveAvailableSeatsAsync(
        IReadOnlyCollection<OrderItem> orderItems,
        int? excludedOrderId = null)
    {
        var requestedSeatsByCourseId = orderItems
            .GroupBy(item => item.CourseId)
            .ToDictionary(group => group.Key, group => group.Sum(item => item.Quantity));
        var courseIds = requestedSeatsByCourseId.Keys.ToList();

        var courses = await Context.Courses
            .Include(course => course.Subject)
            .Where(course => courseIds.Contains(course.Id) && !course.IsDeleted)
            .ToDictionaryAsync(course => course.Id);

        var occupiedSeatsQuery = Context.OrderItems
            .Where(item =>
                courseIds.Contains(item.CourseId) &&
                !item.IsDeleted &&
                item.Order != null &&
                !item.Order.IsDeleted &&
                (item.Order.Status == OrderStatus.Paid || item.Order.Status == OrderStatus.Completed));

        if (excludedOrderId.HasValue)
        {
            occupiedSeatsQuery = occupiedSeatsQuery
                .Where(item => item.OrderId != excludedOrderId.Value);
        }

        var occupiedSeats = await occupiedSeatsQuery
            .GroupBy(item => item.CourseId)
            .Select(group => new
            {
                CourseId = group.Key,
                OccupiedSeats = group.Sum(item => item.Quantity)
            })
            .ToDictionaryAsync(item => item.CourseId, item => item.OccupiedSeats);

        foreach (var (courseId, requestedSeats) in requestedSeatsByCourseId)
        {
            if (!courses.TryGetValue(courseId, out var course) ||
                course.Subject is null ||
                course.Subject.IsDeleted)
            {
                throw new InvalidOperationException("Jedna z pozycji zamowienia odnosi sie do nieistniejacego kursu.");
            }

            var seatsAlreadyTaken = occupiedSeats.GetValueOrDefault(courseId);
            if (seatsAlreadyTaken + requestedSeats > course.Capacity)
            {
                throw new InvalidOperationException(
                    $"Brak wolnych miejsc na kursie {BuildCourseDisplayName(course)}.");
            }
        }
    }

    private async Task<string> GenerateOrderNumber()
    {
        var year = DateTime.UtcNow.Year;
        var prefix = $"ORD-{year}-";
        var lastOrderNumber = await Context.Orders
            .IgnoreQueryFilters()
            .Where(order => order.OrderNumber.StartsWith(prefix))
            .OrderByDescending(order => order.OrderNumber)
            .Select(order => order.OrderNumber)
            .FirstOrDefaultAsync();

        var nextNumber = 1;

        if (!string.IsNullOrWhiteSpace(lastOrderNumber))
        {
            var suffix = lastOrderNumber[prefix.Length..];
            if (int.TryParse(suffix, out var parsed))
            {
                nextNumber = parsed + 1;
            }
        }

        return $"{prefix}{nextNumber:D4}";
    }

    // private static OrderDto MapOrderDto(Order order)
    // {
    //     return new OrderDto
    //     {
    //         Id = order.Id,
    //         OrderNumber = order.OrderNumber,
    //         UserId = order.UserId,
    //         BuyerProfileId = order.BuyerProfileId,
    //         BuyerFullName = BuildBuyerFullName(order.BuyerProfile),
    //         BuyerEmail = order.User?.Email ?? order.BuyerProfile?.ContactEmail ?? string.Empty,
    //         Status = (int)order.Status,
    //         StatusLabel = GetOrderStatusLabel(order.Status),
    //         Currency = order.Currency,
    //         SubtotalAmount = order.SubtotalAmount,
    //         DiscountAmount = order.DiscountAmount,
    //         TotalAmount = order.TotalAmount,
    //         OrderedAt = order.OrderedAt,
    //         PaidAt = order.PaidAt,
    //         PaymentCount = order.Payments.Count,
    //         Items = order.OrderItems
    //             .OrderBy(item => item.Id)
    //             .Select(item => new OrderItemDto
    //             {
    //                 Id = item.Id,
    //                 CourseId = item.CourseId,
    //                 CourseCode = item.CourseCodeSnapshot,
    //                 CourseTitle = item.CourseTitleSnapshot,
    //                 SemesterName = item.SemesterNameSnapshot,
    //                 LecturerFullName = item.LecturerSnapshot,
    //                 Quantity = item.Quantity,
    //                 UnitPrice = item.UnitPrice,
    //                 LineTotal = item.LineTotal,
    //                 EnrollmentCount = item.Enrollments.Count(enrollment => !enrollment.IsDeleted)
    //             })
    //             .ToList()
    //     };
    // }

    private static void EnsureLockedEnrollmentsRemainAttached(
        Order order,
        int nextBuyerProfileId,
        IReadOnlyCollection<OrderItem> nextItems,
        IReadOnlyCollection<OrderItem> currentItems)
    {
        var currentItemsWithEnrollments = currentItems
            .Where(item => item.Enrollments.Any(enrollment => !enrollment.IsDeleted))
            .ToList();

        if (currentItemsWithEnrollments.Count == 0)
        {
            return;
        }

        if (order.BuyerProfileId != nextBuyerProfileId)
        {
            throw new InvalidOperationException(
                "Nie mozna zmienic kupujacego w zamowieniu, ktore posiada aktywne zapisy.");
        }

        var nextCourseIds = nextItems
            .Select(item => item.CourseId)
            .ToHashSet();

        var removedOrChangedItem = currentItemsWithEnrollments
            .FirstOrDefault(item => !nextCourseIds.Contains(item.CourseId));

        if (removedOrChangedItem is not null)
        {
            throw new InvalidOperationException(
                $"Nie mozna usunac ani zmienic pozycji {BuildCourseDisplayName(removedOrChangedItem.CourseCodeSnapshot, removedOrChangedItem.CourseTitleSnapshot)}, poniewaz posiada aktywne zapisy.");
        }
    }

    private static string BuildBuyerFullName(BuyerProfile? buyer)
    {
        if (buyer is null)
        {
            return string.Empty;
        }

        return string.Join(
            " ",
            new[] { buyer.FirstName, buyer.MiddleName, buyer.LastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }

    private static string BuildBuyerFullName(string? firstName, string? middleName, string? lastName)
    {
        return string.Join(
            " ",
            new[] { firstName, middleName, lastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value!.Trim()));
    }

    private static string BuildLecturerSnapshot(Course course)
    {
        var lecturers = course.Deliveries
            .OrderBy(item => item.SortOrder)
            .SelectMany(item => item.Lecturers
                .Where(lecturer => lecturer.Lecturer != null && !lecturer.Lecturer.IsDeleted)
                .OrderBy(lecturer => lecturer.SortOrder)
                .Select(lecturer => lecturer.Lecturer!))
            .GroupBy(lecturer => lecturer.Id)
            .Select(group => group.First())
            .ToList();

        if (lecturers.Count == 0)
        {
            return string.Empty;
        }

        return string.Join(", ", lecturers.Select(lecturer =>
            string.Join(
                " ",
                new[] { lecturer.LecturerTitle?.Name, lecturer.FirstName, lecturer.LastName }
                    .Where(value => !string.IsNullOrWhiteSpace(value))
                    .Select(value => value!.Trim()))));
    }

    private static string BuildLecturerFullName(string? title, string? firstName, string? lastName)
    {
        return string.Join(
            " ",
            new[] { title, firstName, lastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value!.Trim()));
    }

    private static OrderStatus GetValidatedOrderStatus(int status)
    {
        if (!Enum.IsDefined(typeof(OrderStatus), status))
        {
            throw new InvalidOperationException("Wybrany status zamowienia jest nieprawidlowy.");
        }

        return (OrderStatus)status;
    }

    private static PaymentStatus GetValidatedPaymentStatus(int status)
    {
        if (!Enum.IsDefined(typeof(PaymentStatus), status))
        {
            throw new InvalidOperationException("Wybrany status platnosci jest nieprawidlowy.");
        }

        return (PaymentStatus)status;
    }

    private static void AddInitialPaymentIfRequested(Order order, CreateOrderRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.InitialPaymentProvider))
        {
            return;
        }

        var status = request.InitialPaymentStatus.HasValue
            ? GetValidatedPaymentStatus(request.InitialPaymentStatus.Value)
            : IsSeatOccupyingStatus(order.Status)
                ? PaymentStatus.Succeeded
                : PaymentStatus.Pending;

        var provider = request.InitialPaymentProvider.Trim();
        var sessionId = string.IsNullOrWhiteSpace(request.InitialPaymentSessionId)
            ? $"{provider}-{order.OrderNumber}".ToLowerInvariant()
            : request.InitialPaymentSessionId.Trim();

        order.Payments.Add(new Payment
        {
            Provider = provider,
            ProviderPaymentId = sessionId,
            TransactionReference = string.IsNullOrWhiteSpace(request.InitialPaymentTransactionReference)
                ? order.OrderNumber
                : request.InitialPaymentTransactionReference.Trim(),
            Amount = order.TotalAmount,
            Currency = order.Currency,
            Status = status,
            PaidAt = status == PaymentStatus.Succeeded ? order.PaidAt ?? DateTime.UtcNow : null
        });
    }

    private static bool MarkLatestPaymentAsSucceeded(Order order, DateTime? paidAt)
    {
        var payment = order.Payments
            .Where(item => !item.IsDeleted)
            .OrderByDescending(item => item.Id)
            .FirstOrDefault();

        if (payment is null)
        {
            return false;
        }

        payment.Status = PaymentStatus.Succeeded;
        payment.PaidAt = payment.PaidAt ?? paidAt ?? DateTime.UtcNow;
        return true;
    }

    private static bool IsSeatOccupyingStatus(OrderStatus status)
    {
        return status == OrderStatus.Paid || status == OrderStatus.Completed;
    }

    private static string BuildCourseDisplayName(IEnumerable<OrderItem> orderItems, int courseId)
    {
        var orderItem = orderItems.FirstOrDefault(item => item.CourseId == courseId);
        if (orderItem is null)
        {
            return "o wskazanym identyfikatorze";
        }

        return BuildCourseDisplayName(orderItem.CourseCodeSnapshot, orderItem.CourseTitleSnapshot);
    }

    private static string BuildCourseDisplayName(Course course)
    {
        return BuildCourseDisplayName(course.Subject?.Code ?? course.Code, course.Subject?.Title ?? string.Empty);
    }

    private static string BuildCourseDisplayName(string code, string title)
    {
        if (string.IsNullOrWhiteSpace(code) && string.IsNullOrWhiteSpace(title))
        {
            return "o wskazanym identyfikatorze";
        }

        if (string.IsNullOrWhiteSpace(title))
        {
            return code;
        }

        if (string.IsNullOrWhiteSpace(code))
        {
            return title;
        }

        return $"{code} - {title}";
    }

    private static string GetOrderStatusLabel(OrderStatus status)
    {
        return status switch
        {
            OrderStatus.Draft => "Szkic",
            OrderStatus.PendingPayment => "Oczekuje na platnosc",
            OrderStatus.Paid => "Oplacone",
            OrderStatus.Cancelled => "Anulowane",
            OrderStatus.Refunded => "Zwrocone",
            OrderStatus.Completed => "Zakonczone",
            _ => "Nieznany"
        };
    }

    private static string GetPaymentStatusLabel(PaymentStatus status)
    {
        return status switch
        {
            PaymentStatus.Pending => "Oczekujaca",
            PaymentStatus.Succeeded => "Oplacona",
            PaymentStatus.Failed => "Nieudana",
            PaymentStatus.Refunded => "Zwrocona",
            PaymentStatus.Cancelled => "Anulowana",
            _ => "Nieznany"
        };
    }

    private static string GetCourseStatusLabel(CourseStatus status)
    {
        return status switch
        {
            CourseStatus.Draft => "Szkic",
            CourseStatus.Published => "Opublikowane",
            CourseStatus.EnrollmentOpen => "Zapisy otwarte",
            CourseStatus.EnrollmentClosed => "Zapisy zamkniete",
            CourseStatus.InProgress => "W trakcie",
            CourseStatus.Completed => "Zakonczone",
            CourseStatus.Archived => "Archiwalne",
            CourseStatus.Cancelled => "Anulowane",
            _ => "Nieznany"
        };
    }
}
