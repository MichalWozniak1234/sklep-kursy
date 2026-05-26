using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Orders;

public class PublicCheckoutRequest
{
    [MinLength(1)]
    public IList<int> CourseIds { get; set; } = new List<int>();
}
