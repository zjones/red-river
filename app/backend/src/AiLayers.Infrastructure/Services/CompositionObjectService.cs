using AiLayers.Application.DTOs;
using AiLayers.Application.Exceptions;
using AiLayers.Application.Services;
using AiLayers.Domain.Entities;
using AiLayers.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AiLayers.Infrastructure.Services;

public class CompositionObjectService(AiLayersDbContext dbContext) : ICompositionObjectService
{
    public async Task<IReadOnlyList<CompositionObjectDto>> GetObjectsByLayerIdAsync(Guid layerId, CancellationToken cancellationToken = default)
    {
        var layerExists = await dbContext.Layers.AnyAsync(x => x.Id == layerId, cancellationToken);
        if (!layerExists)
        {
            throw new NotFoundException($"Layer '{layerId}' was not found.");
        }

        return await dbContext.CompositionObjects
            .AsNoTracking()
            .Where(x => x.LayerId == layerId)
            .OrderBy(x => x.ZIndex)
            .ThenBy(x => x.CreatedAtUtc)
            .Select(x => MapObject(x))
            .ToListAsync(cancellationToken);
    }

    public async Task<CompositionObjectDto> CreateObjectAsync(Guid layerId, CreateCompositionObjectRequest request, CancellationToken cancellationToken = default)
    {
        ValidateObjectRequest(request.Name, request.Width, request.Height, request.DataJson);

        var layerExists = await dbContext.Layers.AnyAsync(x => x.Id == layerId, cancellationToken);
        if (!layerExists)
        {
            throw new NotFoundException($"Layer '{layerId}' was not found.");
        }

        var now = DateTime.UtcNow;
        var entity = new CompositionObject
        {
            Id = Guid.NewGuid(),
            LayerId = layerId,
            Name = request.Name.Trim(),
            SemanticRole = request.SemanticRole,
            Type = request.Type,
            X = request.X,
            Y = request.Y,
            Width = request.Width,
            Height = request.Height,
            Rotation = request.Rotation,
            ZIndex = request.ZIndex,
            Visible = request.Visible,
            DataJson = request.DataJson,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };

        dbContext.CompositionObjects.Add(entity);
        await dbContext.SaveChangesAsync(cancellationToken);
        return MapObject(entity);
    }

    public async Task<CompositionObjectDto> UpdateObjectAsync(Guid id, UpdateCompositionObjectRequest request, CancellationToken cancellationToken = default)
    {
        ValidateObjectRequest(request.Name, request.Width, request.Height, request.DataJson);

        var entity = await dbContext.CompositionObjects.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (entity is null)
        {
            throw new NotFoundException($"Composition object '{id}' was not found.");
        }

        entity.Name = request.Name.Trim();
        entity.SemanticRole = request.SemanticRole;
        entity.Type = request.Type;
        entity.X = request.X;
        entity.Y = request.Y;
        entity.Width = request.Width;
        entity.Height = request.Height;
        entity.Rotation = request.Rotation;
        entity.ZIndex = request.ZIndex;
        entity.Visible = request.Visible;
        entity.DataJson = request.DataJson;
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await dbContext.SaveChangesAsync(cancellationToken);
        return MapObject(entity);
    }

    public async Task DeleteObjectAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var entity = await dbContext.CompositionObjects.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (entity is null)
        {
            throw new NotFoundException($"Composition object '{id}' was not found.");
        }

        dbContext.CompositionObjects.Remove(entity);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    private static void ValidateObjectRequest(string name, double width, double height, string dataJson)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ValidationException("Object name is required.");
        }

        if (width <= 0 || height <= 0)
        {
            throw new ValidationException("Object width and height must be greater than zero.");
        }

        if (string.IsNullOrWhiteSpace(dataJson))
        {
            throw new ValidationException("Object dataJson is required.");
        }
    }

    private static CompositionObjectDto MapObject(CompositionObject entity)
    {
        return new CompositionObjectDto(
            entity.Id,
            entity.LayerId,
            entity.Name,
            entity.SemanticRole,
            entity.Type,
            entity.X,
            entity.Y,
            entity.Width,
            entity.Height,
            entity.Rotation,
            entity.ZIndex,
            entity.Visible,
            entity.DataJson,
            entity.CreatedAtUtc,
            entity.UpdatedAtUtc);
    }
}
