import { Rect } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { CanvasLayer } from "../types/canvas";

type CanvasLayerItemProps = {
  layer: CanvasLayer;
  isSelected: boolean;
  onSelect: (layerId: string) => void;
  onChange: (layerId: string, updates: Partial<CanvasLayer>) => void;
};

export function CanvasLayerItem({ layer, isSelected, onSelect, onChange }: CanvasLayerItemProps) {
  const onDragEnd = (event: KonvaEventObject<DragEvent>) => {
    onChange(layer.id, {
      x: event.target.x(),
      y: event.target.y()
    });
  };

  const onTransformEnd = (event: KonvaEventObject<Event>) => {
    const node = event.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    node.scaleX(1);
    node.scaleY(1);

    onChange(layer.id, {
      x: node.x(),
      y: node.y(),
      rotation: node.rotation(),
      width: Math.max(20, node.width() * scaleX),
      height: Math.max(20, node.height() * scaleY)
    });
  };

  return (
    <Rect
      id={layer.id}
      x={layer.x}
      y={layer.y}
      width={layer.width}
      height={layer.height}
      rotation={layer.rotation}
      opacity={layer.opacity}
      visible={layer.visible}
      fill="#60a5fa"
      draggable
      stroke={isSelected ? "#2563eb" : "#1d4ed8"}
      strokeWidth={isSelected ? 3 : 1}
      onClick={() => onSelect(layer.id)}
      onTap={() => onSelect(layer.id)}
      onDragEnd={onDragEnd}
      onTransformEnd={onTransformEnd}
    />
  );
}
