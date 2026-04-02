using AiLayers.Domain.Enums;

namespace AiLayers.Domain.Entities;

public class Layer
{
    public Guid Id { get; set; }
    public Guid ProjectId { get; set; }
    public string Name { get; set; } = string.Empty;
    public LayerType Type { get; set; }
    public int ZIndex { get; set; }
    public double Opacity { get; set; }
    public bool Visible { get; set; } = true;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }

    public Project? Project { get; set; }
    public List<CompositionObject> CompositionObjects { get; set; } = [];
    public List<Annotation> Annotations { get; set; } = [];
}
