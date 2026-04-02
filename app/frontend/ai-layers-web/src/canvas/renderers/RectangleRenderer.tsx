import type { KonvaEventObject } from "konva/lib/Node";
import { Rect } from "react-konva";
import type { RectangleData } from "../../types/canvas";
import type { RendererProps } from "./types";

export function RectangleRenderer({
  objectItem,
  data,
  isSelected,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd
}: RendererProps<RectangleData>) {
  const handleTransformEnd = (event: KonvaEventObject<Event>) => {
    const node = event.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);

    onTransformEnd(objectItem.id, {
      x: node.x(),
      y: node.y(),
      rotation: node.rotation(),
      width: Math.max(20, node.width() * scaleX),
      height: Math.max(20, node.height() * scaleY)
    });
  };

  return (
    <Rect
      id={objectItem.id}
      x={objectItem.x}
      y={objectItem.y}
      width={objectItem.width}
      height={objectItem.height}
      rotation={objectItem.rotation}
      visible={objectItem.visible}
      draggable
      fill={data.fill}
      stroke={isSelected ? "#2563eb" : data.stroke ?? "#1d4ed8"}
      strokeWidth={isSelected ? 3 : data.strokeWidth ?? 1}
      onClick={() => onSelect(objectItem.id)}
      onTap={() => onSelect(objectItem.id)}
      onDragMove={(event) => onDragMove(objectItem.id, { x: event.target.x(), y: event.target.y() })}
      onDragEnd={(event) => onDragEnd(objectItem.id, { x: event.target.x(), y: event.target.y() })}
      onTransformEnd={handleTransformEnd}
    />
  );
}
