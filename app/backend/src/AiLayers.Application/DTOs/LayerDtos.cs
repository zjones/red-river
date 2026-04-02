using AiLayers.Domain.Enums;

namespace AiLayers.Application.DTOs;

public sealed record LayerDto(
    Guid Id,
    Guid ProjectId,
    string Name,
    LayerType Type,
    int ZIndex,
    double Opacity,
    bool Visible,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public sealed record CreateLayerRequest(
    string Name,
    LayerType Type,
    int ZIndex,
    double Opacity,
    bool Visible);

public sealed record UpdateLayerRequest(
    string Name,
    LayerType Type,
    int ZIndex,
    double Opacity,
    bool Visible);
