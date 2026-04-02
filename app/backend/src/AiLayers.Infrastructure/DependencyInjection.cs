using AiLayers.Application.Services;
using AiLayers.Infrastructure.Persistence;
using AiLayers.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace AiLayers.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, string connectionString)
    {
        services.AddDbContext<AiLayersDbContext>(options =>
            options.UseSqlite(connectionString));

        services.AddScoped<IProjectService, ProjectService>();
        services.AddScoped<ILayerService, LayerService>();
        services.AddScoped<ICompositionObjectService, CompositionObjectService>();
        services.AddScoped<IAnnotationService, AnnotationService>();

        return services;
    }
}
