using AiLayers.Application.DTOs;

namespace AiLayers.Application.Services;

public interface ICompositionObjectService
{
    Task<IReadOnlyList<CompositionObjectDto>> GetObjectsByLayerIdAsync(Guid layerId, CancellationToken cancellationToken = default);
    Task<CompositionObjectDto> CreateObjectAsync(Guid layerId, CreateCompositionObjectRequest request, CancellationToken cancellationToken = default);
    Task<CompositionObjectDto> UpdateObjectAsync(Guid id, UpdateCompositionObjectRequest request, CancellationToken cancellationToken = default);
    Task DeleteObjectAsync(Guid id, CancellationToken cancellationToken = default);
}
