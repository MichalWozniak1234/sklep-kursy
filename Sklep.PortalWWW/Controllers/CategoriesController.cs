using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;

namespace Sklep.PortalWWW.Controllers;

public class CategoriesController : PortalBaseController
{
    private readonly Lazy<ICategoryService> _categoryService;

    public CategoriesController(IServiceProvider serviceProvider)
    {
        _categoryService = serviceProvider.GetRequiredService<Lazy<ICategoryService>>();
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var categories = await _categoryService.Value.GetPublicCategories();
        return Ok(categories);
    }
}
