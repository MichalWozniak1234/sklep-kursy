using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Categories;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class CategoriesController : IntranetBaseController
{
    private readonly Lazy<ICategoryService> _categoryService;

    public CategoriesController(IServiceProvider serviceProvider)
    {
        _categoryService = serviceProvider.GetRequiredService<Lazy<ICategoryService>>();
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var categories = await _categoryService.Value.GetAllCategories();
        return Ok(categories);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var category = await _categoryService.Value.GetCategory(id);

        if (category is null)
        {
            return NotFound();
        }

        return Ok(category);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCategoryRequest request)
    {
        var category = await _categoryService.Value.CreateCategory(request);
        return CreatedAtAction(nameof(GetById), new { id = category.Id }, category);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCategoryRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        var category = await _categoryService.Value.UpdateCategory(request);

        if (category is null)
        {
            return NotFound();
        }

        return Ok(category);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _categoryService.Value.DeleteCategory(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
