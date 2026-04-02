using AiLayers.Domain.Enums;

namespace AiLayers.Application.DTOs;

public sealed record CompositionObjectDto(
    Guid Id,
    Guid LayerId,
    string Name,
    SemanticRole SemanticRole,
    CompositionObjectType Type,
    double X,
    double Y,
    double Width,
    double Height,
    double Rotation,
    int ZIndex,
    bool Visible,
    string DataJson,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public sealed record CreateCompositionObjectRequest(
    string Name,
    SemanticRole SemanticRole,
    CompositionObjectType Type,
    double X,
    double Y,
    double Width,
    double Height,
    double Rotation,
    int ZIndex,
    bool Visible,
    string DataJson);

public sealed record UpdateCompositionObjectRequest(
    string Name,
    SemanticRole SemanticRole,
    CompositionObjectType Type,
    double X,
    double Y,
    double Width,
    double Height,
    double Rotation,
    int ZIndex,
    bool Visible,
    string DataJson);
