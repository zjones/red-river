using AiLayers.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AiLayers.Infrastructure.Persistence;

public class AiLayersDbContext(DbContextOptions<AiLayersDbContext> options) : DbContext(options)
{
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<Layer> Layers => Set<Layer>();
    public DbSet<CompositionObject> CompositionObjects => Set<CompositionObject>();
    public DbSet<Annotation> Annotations => Set<Annotation>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Project>(entity =>
        {
            entity.ToTable("Projects");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).HasMaxLength(200).IsRequired();
            entity.Property(x => x.CanvasWidth).IsRequired();
            entity.Property(x => x.CanvasHeight).IsRequired();
            entity.Property(x => x.CreatedAtUtc).IsRequired();
            entity.Property(x => x.UpdatedAtUtc).IsRequired();

            entity.HasMany(x => x.Layers)
                .WithOne(x => x.Project)
                .HasForeignKey(x => x.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Layer>(entity =>
        {
            entity.ToTable("Layers");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).HasMaxLength(200).IsRequired();
            entity.Property(x => x.Type).HasConversion<int>().IsRequired();
            entity.Property(x => x.ZIndex).IsRequired();
            entity.Property(x => x.Opacity).IsRequired();
            entity.Property(x => x.Visible).IsRequired();
            entity.Property(x => x.CreatedAtUtc).IsRequired();
            entity.Property(x => x.UpdatedAtUtc).IsRequired();

            entity.HasIndex(x => x.ProjectId);
            entity.HasIndex(x => new { x.ProjectId, x.ZIndex });

            entity.HasMany(x => x.CompositionObjects)
                .WithOne(x => x.Layer)
                .HasForeignKey(x => x.LayerId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(x => x.Annotations)
                .WithOne(x => x.Layer)
                .HasForeignKey(x => x.LayerId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<CompositionObject>(entity =>
        {
            entity.ToTable("CompositionObjects");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).HasMaxLength(200).IsRequired();
            entity.Property(x => x.SemanticRole).HasConversion<int>().IsRequired();
            entity.Property(x => x.Type).HasConversion<int>().IsRequired();
            entity.Property(x => x.X).IsRequired();
            entity.Property(x => x.Y).IsRequired();
            entity.Property(x => x.Width).IsRequired();
            entity.Property(x => x.Height).IsRequired();
            entity.Property(x => x.Rotation).IsRequired();
            entity.Property(x => x.ZIndex).IsRequired();
            entity.Property(x => x.Visible).IsRequired();
            entity.Property(x => x.DataJson).HasMaxLength(8000).IsRequired();
            entity.Property(x => x.CreatedAtUtc).IsRequired();
            entity.Property(x => x.UpdatedAtUtc).IsRequired();

            entity.HasIndex(x => x.LayerId);
            entity.HasIndex(x => new { x.LayerId, x.ZIndex });
        });

        modelBuilder.Entity<Annotation>(entity =>
        {
            entity.ToTable(tableBuilder =>
            {
                tableBuilder.HasCheckConstraint(
                    "CK_Annotations_Target",
                    "(\"LayerId\" IS NOT NULL AND \"CompositionObjectId\" IS NULL) OR (\"LayerId\" IS NULL AND \"CompositionObjectId\" IS NOT NULL)");
            });
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Type).HasConversion<int>().IsRequired();
            entity.Property(x => x.Key).HasMaxLength(200);
            entity.Property(x => x.Value).HasMaxLength(4000).IsRequired();
            entity.Property(x => x.CreatedAtUtc).IsRequired();
            entity.Property(x => x.UpdatedAtUtc).IsRequired();

            entity.HasIndex(x => x.LayerId);
            entity.HasIndex(x => x.CompositionObjectId);

            entity.HasOne(x => x.CompositionObject)
                .WithMany(x => x.Annotations)
                .HasForeignKey(x => x.CompositionObjectId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
