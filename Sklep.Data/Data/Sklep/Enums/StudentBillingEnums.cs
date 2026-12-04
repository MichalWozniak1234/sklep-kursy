namespace Sklep.Data.Data.Sklep.Enums;

public enum BillingAgreementStatus
{
    Draft = 0,
    Active = 1,
    Suspended = 2,
    Closed = 3
}

public enum StudentChargeStatus
{
    Pending = 0,
    Paid = 1,
    Overdue = 2,
    Cancelled = 3
}

public enum TuitionDiscountCategory
{
    ParentEmployee = 0,
    StudentEmployee = 1,
    FinancialHardship = 2,
    Other = 3
}

public enum TuitionDiscountType
{
    Percentage = 0,
    FixedAmount = 1
}

public enum TuitionDiscountRequestStatus
{
    Draft = 0,
    Submitted = 1,
    Approved = 2,
    Rejected = 3,
    Withdrawn = 4
}
