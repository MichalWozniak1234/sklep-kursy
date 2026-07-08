using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Repositories;
using Sklep.Models;
using Xunit;

namespace Sklep.Tests;

public class ScheduleStandardBlockRepositoryTests
{
    private static DbContextOptions<SklepDbContext> CreateOptions() =>
        new DbContextOptionsBuilder<SklepDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(w => w.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;

    [Fact]
    public async Task GetActiveStandardBlocksAsync_ReturnsDefaultsWhenTableEmpty()
    {
        var options = CreateOptions();

        await using var context = new SklepDbContext(options);
        var repository = new ScheduleStandardBlockRepository(context);

        var blocks = await repository.GetActiveStandardBlocksAsync();

        Assert.Equal(5, blocks.Count);
        Assert.Equal(ScheduleStandardBlockDefaults.CreateDefaultBlockDtos()[0].Label, blocks[0].Label);
    }

    [Fact]
    public async Task GetActiveStandardBlocksAsync_ReturnsSeededBlocksFromDatabase()
    {
        var options = CreateOptions();

        await using var context = new SklepDbContext(options);
        ScheduleStandardBlockSeedData.Initialize(context);

        var repository = new ScheduleStandardBlockRepository(context);
        var blocks = await repository.GetActiveStandardBlocksAsync();

        Assert.Equal(5, blocks.Count);
        Assert.Equal(480, blocks[0].StartMinutes);
        Assert.Equal(615, blocks[0].EndMinutes);
    }

    [Fact]
    public void SeedData_DoesNotDuplicateExistingBlocks()
    {
        var options = CreateOptions();

        using var context = new SklepDbContext(options);
        ScheduleStandardBlockSeedData.Initialize(context);
        ScheduleStandardBlockSeedData.Initialize(context);

        Assert.Equal(5, context.ScheduleStandardBlocks.Count(block => !block.IsDeleted));
    }
}
