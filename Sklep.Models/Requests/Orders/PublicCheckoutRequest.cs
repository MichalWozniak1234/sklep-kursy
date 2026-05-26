using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Orders;

public class PublicCheckoutRequest
{
    [Range(1, int.MaxValue)]
    public int BuyerProfileId { get; set; }

    [MinLength(1)]
    public IList<int> CourseIds { get; set; } = new List<int>();
}
