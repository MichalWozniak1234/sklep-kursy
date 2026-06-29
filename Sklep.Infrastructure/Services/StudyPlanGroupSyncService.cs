using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;

namespace Sklep.Infrastructure.Services;

public class StudyPlanGroupSyncService : IStudyPlanGroupSyncService
{
    private readonly SklepDbContext _context;
    private readonly IStudyPlanEnrollmentSyncService _studyPlanEnrollmentSyncService;

    public StudyPlanGroupSyncService(
        SklepDbContext context,
        IStudyPlanEnrollmentSyncService studyPlanEnrollmentSyncService)
    {
        _context = context;
        _studyPlanEnrollmentSyncService = studyPlanEnrollmentSyncService;
    }

    public async Task SyncGroupToStudyPlanAsync(int studentGroupId)
    {
        var group = await _context.StudentGroups
            .Include(item => item.Members)
            .FirstOrDefaultAsync(item => item.Id == studentGroupId);

        if (group?.StudyPlanId is not > 0)
        {
            return;
        }

        await UpsertGroupAssignmentsAsync(group);
        await _context.SaveChangesAsync();
        await _studyPlanEnrollmentSyncService.SyncStudyPlanStudentsAsync(group.StudyPlanId.Value);
    }

    public async Task SyncGroupUnlinkedAsync(int studentGroupId, int? previousStudyPlanId)
    {
        if (previousStudyPlanId is not > 0)
        {
            return;
        }

        var assignments = await _context.StudentStudyPlans
            .Where(assignment =>
                assignment.StudyPlanId == previousStudyPlanId &&
                assignment.Source == StudentStudyPlanSource.Group &&
                assignment.StudentGroupId == studentGroupId)
            .ToListAsync();

        if (assignments.Count == 0)
        {
            return;
        }

        _context.StudentStudyPlans.RemoveRange(assignments);
        await _context.SaveChangesAsync();
        await _studyPlanEnrollmentSyncService.SyncStudyPlanStudentsAsync(previousStudyPlanId.Value);
    }

    public async Task SyncStudyPlanGroupsAsync(int studyPlanId)
    {
        var groupIds = await _context.StudentGroups
            .AsNoTracking()
            .Where(group => group.StudyPlanId == studyPlanId)
            .Select(group => group.Id)
            .ToListAsync();

        foreach (var groupId in groupIds)
        {
            await SyncGroupToStudyPlanAsync(groupId);
        }
    }

    private async Task UpsertGroupAssignmentsAsync(StudentGroup group)
    {
        var planId = group.StudyPlanId!.Value;
        var activeMemberIds = group.Members
            .Where(member => !member.IsDeleted && member.IsActive && member.StudentProfileId.HasValue)
            .Select(member => member.StudentProfileId!.Value)
            .Distinct()
            .ToList();

        var existingGroupAssignments = await _context.StudentStudyPlans
            .Where(assignment => assignment.StudyPlanId == planId && assignment.StudentGroupId == group.Id)
            .ToListAsync();

        foreach (var memberId in activeMemberIds)
        {
            var assignment = existingGroupAssignments.FirstOrDefault(item => item.StudentProfileId == memberId);
            if (assignment is not null)
            {
                assignment.IsDeleted = false;
                continue;
            }

            var existingManualOrPurchase = await _context.StudentStudyPlans
                .FirstOrDefaultAsync(item =>
                    item.StudyPlanId == planId &&
                    item.StudentProfileId == memberId &&
                    item.Source != StudentStudyPlanSource.Group);

            if (existingManualOrPurchase is not null)
            {
                continue;
            }

            _context.StudentStudyPlans.Add(new StudentStudyPlan
            {
                StudyPlanId = planId,
                StudentProfileId = memberId,
                StudentGroupId = group.Id,
                Source = StudentStudyPlanSource.Group,
                AssignedAt = DateTime.UtcNow,
            });
        }

        foreach (var assignment in existingGroupAssignments.Where(item => !activeMemberIds.Contains(item.StudentProfileId)))
        {
            _context.StudentStudyPlans.Remove(assignment);
        }
    }
}
