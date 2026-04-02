using AiLayers.Application.DTOs;
using AiLayers.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace AiLayers.Api.Controllers;

[ApiController]
[Route("api")]
public class LayersController(ILayerService layerService) : ControllerBase
{
    [HttpGet("projects/{projectId:guid}/layers")]
    public async Task<ActionResult<IReadOnlyList<LayerDto>>> GetLayersByProject(Guid projectId, CancellationToken cancellationToken)
    {
        var layers = await layerService.GetLayersByProjectIdAsync(projectId, cancellationToken);
        return Ok(layers);
    }

    [HttpPost("projects/{projectId:guid}/layers")]
    public async Task<ActionResult<LayerDto>> CreateLayer(Guid projectId, [FromBody] CreateLayerRequest request, CancellationToken cancellationToken)
    {
        var created = await layerService.CreateLayerAsync(projectId, request, cancellationToken);
        return Created($"/api/layers/{created.Id}", created);
    }

    [HttpPut("layers/{id:guid}")]
    public async Task<ActionResult<LayerDto>> UpdateLayer(Guid id, [FromBody] UpdateLayerRequest request, CancellationToken cancellationToken)
    {
        var updated = await layerService.UpdateLayerAsync(id, request, cancellationToken);
        return Ok(updated);
    }

    [HttpDelete("layers/{id:guid}")]
    public async Task<IActionResult> DeleteLayer(Guid id, CancellationToken cancellationToken)
    {
        await layerService.DeleteLayerAsync(id, cancellationToken);
        return NoContent();
    }
}
