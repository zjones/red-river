using AiLayers.Application.DTOs;
using AiLayers.Application.Exceptions;
using AiLayers.Application.Services;
using AiLayers.Domain.Entities;
using AiLayers.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AiLayers.Infrastructure.Services;

public class LayerService(AiLayersDbContext dbContext) : ILayerService
{
    public async Task<IReadOnlyList<LayerDto>> GetLayersByProjectIdAsync(Guid projectId, CancellationToken cancellationToken = default)
    {
        var projectExists = await dbContext.Projects.AnyAsync(x => x.Id == projectId, cancellationToken);
        if (!projectExists)
        {
            throw new NotFoundException($"Project '{projectId}' was not found.");
        }

        return await dbContext.Layers
            .AsNoTracking()
            .Where(x => x.ProjectId == projectId)
            .OrderBy(x => x.ZIndex)
            .ThenBy(x => x.CreatedAtUtc)
            .Select(x => MapLayer(x))
            .ToListAsync(cancellationToken);
    }

    public async Task<LayerDto> CreateLayerAsync(Guid projectId, CreateLayerRequest request, CancellationToken cancellationToken = default)
    {
        ValidateLayerRequest(request.Name, request.Opacity);

        var projectExists = await dbContext.Projects.AnyAsync(x => x.Id == projectId, cancellationToken);
        if (!projectExists)
        {
            throw new NotFoundException($"Project '{projectId}' was not found.");
        }

        var now = DateTime.UtcNow;
        var entity = new Layer
        {
            Id = Guid.NewGuid(),
            ProjectId = projectId,
            Name = request.Name.Trim(),
            Type = request.Type,
            ZIndex = request.ZIndex,
            Opacity = request.Opacity,
            Visible = request.Visible,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };

        dbContext.Layers.Add(entity);
        await dbContext.SaveChangesAsync(cancellationToken);

        return MapLayer(entity);
    }

    public async Task<LayerDto> UpdateLayerAsync(Guid id, UpdateLayerRequest request, CancellationToken cancellationToken = default)
    {
        ValidateLayerRequest(request.Name, request.Opacity);

        var entity = await dbContext.Layers.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (entity is null)
        {
            throw new NotFoundException($"Layer '{id}' was not found.");
        }

        entity.Name = request.Name.Trim();
        entity.Type = request.Type;
        entity.ZIndex = request.ZIndex;
        entity.Opacity = request.Opacity;
        entity.Visible = request.Visible;
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await dbContext.SaveChangesAsync(cancellationToken);
        return MapLayer(entity);
    }

    public async Task DeleteLayerAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var entity = await dbContext.Layers.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (entity is null)
        {
            throw new NotFoundException($"Layer '{id}' was not found.");
        }

        dbContext.Layers.Remove(entity);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    private static void ValidateLayerRequest(string name, double opacity)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ValidationException("Layer name is required.");
        }

        if (opacity < 0 || opacity > 1)
        {
            throw new ValidationException("Layer opacity must be between 0 and 1.");
        }
    }

    private static LayerDto MapLayer(Layer layer)
    {
        return new LayerDto(
            layer.Id,
            layer.ProjectId,
            layer.Name,
            layer.Type,
            layer.ZIndex,
            layer.Opacity,
            layer.Visible,
            layer.CreatedAtUtc,
            layer.UpdatedAtUtc);
    }
}
