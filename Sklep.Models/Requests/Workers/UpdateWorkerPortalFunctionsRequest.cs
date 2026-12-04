namespace Sklep.Models.Requests.Workers;

public class UpdateWorkerPortalFunctionsRequest
{
    public IList<int> PortalFunctionIds { get; set; } = new List<int>();
}
