namespace AiLayers.Application.DTOs;

public sealed record ProjectDto(
    Guid Id,
    string Name,
    int CanvasWidth,
    int CanvasHeight,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public sealed record CreateProjectRequest(
    string Name,
    int CanvasWidth,
    int CanvasHeight);

public sealed record UpdateProjectRequest(
    string Name,
    int CanvasWidth,
    int CanvasHeight);
