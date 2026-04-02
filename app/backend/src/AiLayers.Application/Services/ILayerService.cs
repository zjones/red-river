using AiLayers.Application.DTOs;

namespace AiLayers.Application.Services;

public interface ILayerService
{
    Task<IReadOnlyList<LayerDto>> GetLayersByProjectIdAsync(Guid projectId, CancellationToken cancellationToken = default);
    Task<LayerDto> CreateLayerAsync(Guid projectId, CreateLayerRequest request, CancellationToken cancellationToken = default);
    Task<LayerDto> UpdateLayerAsync(Guid id, UpdateLayerRequest request, CancellationToken cancellationToken = default);
    Task DeleteLayerAsync(Guid id, CancellationToken cancellationToken = default);
}
