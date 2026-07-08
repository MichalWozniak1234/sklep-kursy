using Sklep.Models;
using Sklep.Models.DTO.Schedule;
using Xunit;

namespace Sklep.Tests;

public class ScheduleStandardBlockDefaultsTests
{
    [Fact]
    public void CreateDefaultBlockDtos_ReturnsFiveBlocksMatchingLegacySchedule()
    {
        var blocks = ScheduleStandardBlockDefaults.CreateDefaultBlockDtos();

        Assert.Equal(5, blocks.Count);
        Assert.Equal("08:00 - 10:15", blocks[0].Label);
        Assert.Equal(480, blocks[0].StartMinutes);
        Assert.Equal(615, blocks[0].EndMinutes);
        Assert.Equal("18:30 - 20:45", blocks[^1].Label);
    }

    [Fact]
    public void GetDefaultStandardBlockMinutes_ReturnsMaxActiveBlockLength()
    {
        Assert.Equal(135, ScheduleStandardBlockDefaults.GetDefaultStandardBlockMinutes());
    }

    [Fact]
    public void ToDto_UsesSortOrderAsIndex()
    {
        var dto = ScheduleStandardBlockDefaults.ToDto(2, 13 * 60 + 30, 15 * 60 + 45);

        Assert.Equal(2, dto.Index);
        Assert.Equal("13:30 - 15:45", dto.Label);
    }
}
