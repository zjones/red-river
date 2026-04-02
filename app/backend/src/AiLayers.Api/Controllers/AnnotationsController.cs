using AiLayers.Application.DTOs;
using AiLayers.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace AiLayers.Api.Controllers;

[ApiController]
[Route("api")]
public class AnnotationsController(IAnnotationService annotationService) : ControllerBase
{
    [HttpGet("layers/{layerId:guid}/annotations")]
    public async Task<ActionResult<IReadOnlyList<AnnotationDto>>> GetLayerAnnotations(
        Guid layerId,
        CancellationToken cancellationToken)
    {
        var annotations = await annotationService.GetLayerAnnotationsAsync(layerId, cancellationToken);
        return Ok(annotations);
    }

    [HttpPost("layers/{layerId:guid}/annotations")]
    public async Task<ActionResult<AnnotationDto>> CreateLayerAnnotation(
        Guid layerId,
        [FromBody] CreateAnnotationRequest request,
        CancellationToken cancellationToken)
    {
        var created = await annotationService.CreateLayerAnnotationAsync(layerId, request, cancellationToken);
        return Created($"/api/annotations/{created.Id}", created);
    }

    [HttpGet("objects/{objectId:guid}/annotations")]
    public async Task<ActionResult<IReadOnlyList<AnnotationDto>>> GetObjectAnnotations(
        Guid objectId,
        CancellationToken cancellationToken)
    {
        var annotations = await annotationService.GetObjectAnnotationsAsync(objectId, cancellationToken);
        return Ok(annotations);
    }

    [HttpPost("objects/{objectId:guid}/annotations")]
    public async Task<ActionResult<AnnotationDto>> CreateObjectAnnotation(
        Guid objectId,
        [FromBody] CreateAnnotationRequest request,
        CancellationToken cancellationToken)
    {
        var created = await annotationService.CreateObjectAnnotationAsync(objectId, request, cancellationToken);
        return Created($"/api/annotations/{created.Id}", created);
    }

    [HttpPut("annotations/{id:guid}")]
    public async Task<ActionResult<AnnotationDto>> UpdateAnnotation(
        Guid id,
        [FromBody] UpdateAnnotationRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await annotationService.UpdateAnnotationAsync(id, request, cancellationToken);
        return Ok(updated);
    }

    [HttpDelete("annotations/{id:guid}")]
    public async Task<IActionResult> DeleteAnnotation(Guid id, CancellationToken cancellationToken)
    {
        await annotationService.DeleteAnnotationAsync(id, cancellationToken);
        return NoContent();
    }
}
