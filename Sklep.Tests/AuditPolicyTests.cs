using Sklep.Data.Data.Audit;
using Sklep.Data.Data.Sklep;
using Xunit;

namespace Sklep.Tests;

public class AuditPolicyTests
{
    [Fact]
    public void RefreshToken_IsNotTracked()
    {
        Assert.False(AuditPolicy.IsTracked(typeof(RefreshToken)));
    }

    [Fact]
    public void Order_IsTrackedWithFullMode()
    {
        Assert.True(AuditPolicy.IsTracked(typeof(Order)));
        Assert.Equal(AuditTrackingMode.Full, AuditPolicy.GetMode(typeof(Order)));
    }

    [Fact]
    public void CourseGroupMember_IsTrackedWithFullMode()
    {
        Assert.True(AuditPolicy.IsTracked(typeof(CourseGroupMember)));
        Assert.Equal(AuditTrackingMode.Full, AuditPolicy.GetMode(typeof(CourseGroupMember)));
    }

    [Fact]
    public void LifecycleOnly_Update_IsNotPersisted()
    {
        Assert.False(AuditPolicy.ShouldPersistAction(
            AuditTrackingMode.LifecycleOnly,
            nameof(AuditActionType.Update)));
    }

    [Fact]
    public void CourseMeeting_IsNotTracked()
    {
        Assert.False(AuditPolicy.IsTracked(typeof(CourseMeeting)));
    }

    [Fact]
    public void CourseTask_IsNotTracked()
    {
        Assert.False(AuditPolicy.IsTracked(typeof(CourseTask)));
    }

    [Fact]
    public void CourseMeetingAttendance_IsNotTracked()
    {
        Assert.False(AuditPolicy.IsTracked(typeof(CourseMeetingAttendance)));
    }

    [Fact]
    public void CourseFinalGrade_IsNotTracked()
    {
        Assert.False(AuditPolicy.IsTracked(typeof(CourseFinalGrade)));
    }

    [Fact]
    public void MobileLoginTicket_IsNotTracked()
    {
        Assert.False(AuditPolicy.IsTracked(typeof(MobileLoginTicket)));
    }
}
