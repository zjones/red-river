using AiLayers.Domain.Enums;

namespace AiLayers.Domain.Entities;

public class CompositionObject
{
    public Guid Id { get; set; }
    public Guid LayerId { get; set; }
    public string Name { get; set; } = string.Empty;
    public SemanticRole SemanticRole { get; set; }
    public CompositionObjectType Type { get; set; }
    public double X { get; set; }
    public double Y { get; set; }
    public double Width { get; set; }
    public double Height { get; set; }
    public double Rotation { get; set; }
    public int ZIndex { get; set; }
    public bool Visible { get; set; } = true;
    public string DataJson { get; set; } = "{}";
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }

    public Layer? Layer { get; set; }
    public List<Annotation> Annotations { get; set; } = [];
}
