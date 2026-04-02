using AiLayers.Application.DTOs;
using AiLayers.Application.Exceptions;
using AiLayers.Application.Services;
using AiLayers.Domain.Entities;
using AiLayers.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AiLayers.Infrastructure.Services;

public class AnnotationService(AiLayersDbContext dbContext) : IAnnotationService
{
    public async Task<IReadOnlyList<AnnotationDto>> GetLayerAnnotationsAsync(Guid layerId, CancellationToken cancellationToken = default)
    {
        var layerExists = await dbContext.Layers.AnyAsync(x => x.Id == layerId, cancellationToken);
        if (!layerExists)
        {
            throw new NotFoundException($"Layer '{layerId}' was not found.");
        }

        return await dbContext.Annotations
            .AsNoTracking()
            .Where(x => x.LayerId == layerId)
            .OrderBy(x => x.CreatedAtUtc)
            .Select(x => MapAnnotation(x))
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<AnnotationDto>> GetObjectAnnotationsAsync(Guid objectId, CancellationToken cancellationToken = default)
    {
        var objectExists = await dbContext.CompositionObjects.AnyAsync(x => x.Id == objectId, cancellationToken);
        if (!objectExists)
        {
            throw new NotFoundException($"Composition object '{objectId}' was not found.");
        }

        return await dbContext.Annotations
            .AsNoTracking()
            .Where(x => x.CompositionObjectId == objectId)
            .OrderBy(x => x.CreatedAtUtc)
            .Select(x => MapAnnotation(x))
            .ToListAsync(cancellationToken);
    }

    public async Task<AnnotationDto> CreateLayerAnnotationAsync(Guid layerId, CreateAnnotationRequest request, CancellationToken cancellationToken = default)
    {
        ValidateAnnotationRequest(request.Value);

        var layerExists = await dbContext.Layers.AnyAsync(x => x.Id == layerId, cancellationToken);
        if (!layerExists)
        {
            throw new NotFoundException($"Layer '{layerId}' was not found.");
        }

        var now = DateTime.UtcNow;
        var entity = new Annotation
        {
            Id = Guid.NewGuid(),
            LayerId = layerId,
            CompositionObjectId = null,
            Type = request.Type,
            Key = NormalizeNullable(request.Key),
            Value = request.Value.Trim(),
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };

        dbContext.Annotations.Add(entity);
        await dbContext.SaveChangesAsync(cancellationToken);
        return MapAnnotation(entity);
    }

    public async Task<AnnotationDto> CreateObjectAnnotationAsync(Guid objectId, CreateAnnotationRequest request, CancellationToken cancellationToken = default)
    {
        ValidateAnnotationRequest(request.Value);

        var objectExists = await dbContext.CompositionObjects.AnyAsync(x => x.Id == objectId, cancellationToken);
        if (!objectExists)
        {
            throw new NotFoundException($"Composition object '{objectId}' was not found.");
        }

        var now = DateTime.UtcNow;
        var entity = new Annotation
        {
            Id = Guid.NewGuid(),
            LayerId = null,
            CompositionObjectId = objectId,
            Type = request.Type,
            Key = NormalizeNullable(request.Key),
            Value = request.Value.Trim(),
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };

        dbContext.Annotations.Add(entity);
        await dbContext.SaveChangesAsync(cancellationToken);
        return MapAnnotation(entity);
    }

    public async Task<AnnotationDto> UpdateAnnotationAsync(Guid id, UpdateAnnotationRequest request, CancellationToken cancellationToken = default)
    {
        ValidateAnnotationRequest(request.Value);

        var entity = await dbContext.Annotations.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (entity is null)
        {
            throw new NotFoundException($"Annotation '{id}' was not found.");
        }

        entity.Type = request.Type;
        entity.Key = NormalizeNullable(request.Key);
        entity.Value = request.Value.Trim();
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await dbContext.SaveChangesAsync(cancellationToken);
        return MapAnnotation(entity);
    }

    public async Task DeleteAnnotationAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var entity = await dbContext.Annotations.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (entity is null)
        {
            throw new NotFoundException($"Annotation '{id}' was not found.");
        }

        dbContext.Annotations.Remove(entity);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    private static void ValidateAnnotationRequest(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new ValidationException("Annotation value is required.");
        }
    }

    private static string? NormalizeNullable(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        return value.Trim();
    }

    private static AnnotationDto MapAnnotation(Annotation entity)
    {
        return new AnnotationDto(
            entity.Id,
            entity.LayerId,
            entity.CompositionObjectId,
            entity.Type,
            entity.Key,
            entity.Value,
            entity.CreatedAtUtc,
            entity.UpdatedAtUtc);
    }
}
