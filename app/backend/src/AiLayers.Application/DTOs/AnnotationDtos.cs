using AiLayers.Domain.Enums;

namespace AiLayers.Application.DTOs;

public sealed record AnnotationDto(
    Guid Id,
    Guid? LayerId,
    Guid? CompositionObjectId,
    AnnotationType Type,
    string? Key,
    string Value,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public sealed record CreateAnnotationRequest(
    AnnotationType Type,
    string? Key,
    string Value);

public sealed record UpdateAnnotationRequest(
    AnnotationType Type,
    string? Key,
    string Value);
