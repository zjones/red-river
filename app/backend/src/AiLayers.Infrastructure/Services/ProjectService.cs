using AiLayers.Application.DTOs;
using AiLayers.Application.Exceptions;
using AiLayers.Application.Services;
using AiLayers.Domain.Entities;
using AiLayers.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AiLayers.Infrastructure.Services;

public class ProjectService(AiLayersDbContext dbContext) : IProjectService
{
    public async Task<IReadOnlyList<ProjectDto>> GetProjectsAsync(CancellationToken cancellationToken = default)
    {
        return await dbContext.Projects
            .OrderByDescending(x => x.UpdatedAtUtc)
            .Select(x => MapProject(x))
            .ToListAsync(cancellationToken);
    }

    public async Task<ProjectDto> GetProjectByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var entity = await dbContext.Projects
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (entity is null)
        {
            throw new NotFoundException($"Project '{id}' was not found.");
        }

        return MapProject(entity);
    }

    public async Task<ProjectDto> CreateProjectAsync(CreateProjectRequest request, CancellationToken cancellationToken = default)
    {
        ValidateProjectRequest(request.Name, request.CanvasWidth, request.CanvasHeight);

        var now = DateTime.UtcNow;
        var entity = new Project
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            CanvasWidth = request.CanvasWidth,
            CanvasHeight = request.CanvasHeight,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };

        dbContext.Projects.Add(entity);
        await dbContext.SaveChangesAsync(cancellationToken);

        return MapProject(entity);
    }

    public async Task<ProjectDto> UpdateProjectAsync(Guid id, UpdateProjectRequest request, CancellationToken cancellationToken = default)
    {
        ValidateProjectRequest(request.Name, request.CanvasWidth, request.CanvasHeight);

        var entity = await dbContext.Projects.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (entity is null)
        {
            throw new NotFoundException($"Project '{id}' was not found.");
        }

        entity.Name = request.Name.Trim();
        entity.CanvasWidth = request.CanvasWidth;
        entity.CanvasHeight = request.CanvasHeight;
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await dbContext.SaveChangesAsync(cancellationToken);
        return MapProject(entity);
    }

    public async Task DeleteProjectAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var entity = await dbContext.Projects.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (entity is null)
        {
            throw new NotFoundException($"Project '{id}' was not found.");
        }

        dbContext.Projects.Remove(entity);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    private static void ValidateProjectRequest(string name, int canvasWidth, int canvasHeight)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ValidationException("Project name is required.");
        }

        if (canvasWidth <= 0 || canvasHeight <= 0)
        {
            throw new ValidationException("Canvas width and height must be positive.");
        }
    }

    private static ProjectDto MapProject(Project project)
    {
        return new ProjectDto(
            project.Id,
            project.Name,
            project.CanvasWidth,
            project.CanvasHeight,
            project.CreatedAtUtc,
            project.UpdatedAtUtc);
    }
}
