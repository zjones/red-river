using AiLayers.Application.DTOs;
using AiLayers.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace AiLayers.Api.Controllers;

[ApiController]
[Route("api")]
public class CompositionObjectsController(ICompositionObjectService compositionObjectService) : ControllerBase
{
    [HttpGet("layers/{layerId:guid}/objects")]
    public async Task<ActionResult<IReadOnlyList<CompositionObjectDto>>> GetObjectsByLayer(
        Guid layerId,
        CancellationToken cancellationToken)
    {
        var objects = await compositionObjectService.GetObjectsByLayerIdAsync(layerId, cancellationToken);
        return Ok(objects);
    }

    [HttpPost("layers/{layerId:guid}/objects")]
    public async Task<ActionResult<CompositionObjectDto>> CreateObject(
        Guid layerId,
        [FromBody] CreateCompositionObjectRequest request,
        CancellationToken cancellationToken)
    {
        var created = await compositionObjectService.CreateObjectAsync(layerId, request, cancellationToken);
        return Created($"/api/objects/{created.Id}", created);
    }

    [HttpPut("objects/{id:guid}")]
    public async Task<ActionResult<CompositionObjectDto>> UpdateObject(
        Guid id,
        [FromBody] UpdateCompositionObjectRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await compositionObjectService.UpdateObjectAsync(id, request, cancellationToken);
        return Ok(updated);
    }

    [HttpDelete("objects/{id:guid}")]
    public async Task<IActionResult> DeleteObject(Guid id, CancellationToken cancellationToken)
    {
        await compositionObjectService.DeleteObjectAsync(id, cancellationToken);
        return NoContent();
    }
}
