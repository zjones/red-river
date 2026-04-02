using AiLayers.Application.DTOs;

namespace AiLayers.Application.Services;

public interface IAnnotationService
{
    Task<IReadOnlyList<AnnotationDto>> GetLayerAnnotationsAsync(Guid layerId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<AnnotationDto>> GetObjectAnnotationsAsync(Guid objectId, CancellationToken cancellationToken = default);
    Task<AnnotationDto> CreateLayerAnnotationAsync(Guid layerId, CreateAnnotationRequest request, CancellationToken cancellationToken = default);
    Task<AnnotationDto> CreateObjectAnnotationAsync(Guid objectId, CreateAnnotationRequest request, CancellationToken cancellationToken = default);
    Task<AnnotationDto> UpdateAnnotationAsync(Guid id, UpdateAnnotationRequest request, CancellationToken cancellationToken = default);
    Task DeleteAnnotationAsync(Guid id, CancellationToken cancellationToken = default);
}
