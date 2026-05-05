namespace Sklep.Models.DTO.SystemParameters;

public class SystemParameterDto
{
    public int Id { get; set; }
    public string Key { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public int ValueType { get; set; }
    public bool IsEditable { get; set; }
}
