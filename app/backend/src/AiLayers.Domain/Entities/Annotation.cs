using AiLayers.Domain.Enums;

namespace AiLayers.Domain.Entities;

public class Annotation
{
    public Guid Id { get; set; }
    public Guid? LayerId { get; set; }
    public Guid? CompositionObjectId { get; set; }
    public AnnotationType Type { get; set; }
    public string? Key { get; set; }
    public string Value { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }

    public Layer? Layer { get; set; }
    public CompositionObject? CompositionObject { get; set; }
}
