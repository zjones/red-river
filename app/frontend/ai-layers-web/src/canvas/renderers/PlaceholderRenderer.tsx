import type { KonvaEventObject } from "konva/lib/Node";
import { Group, Rect, Text } from "react-konva";
import type { PlaceholderData } from "../../types/canvas";
import type { RendererProps } from "./types";

export function PlaceholderRenderer({
  objectItem,
  data,
  isSelected,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd
}: RendererProps<PlaceholderData>) {
  const dash = data.borderStyle === "dashed" ? [8, 6] : undefined;
  const strokeColor = isSelected ? "#2563eb" : "#6b7280";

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
    <Group
      id={objectItem.id}
      x={objectItem.x}
      y={objectItem.y}
      width={objectItem.width}
      height={objectItem.height}
      rotation={objectItem.rotation}
      visible={objectItem.visible}
      draggable
      onClick={() => onSelect(objectItem.id)}
      onTap={() => onSelect(objectItem.id)}
      onDragMove={(event) => onDragMove(objectItem.id, { x: event.target.x(), y: event.target.y() })}
      onDragEnd={(event) => onDragEnd(objectItem.id, { x: event.target.x(), y: event.target.y() })}
      onTransformEnd={handleTransformEnd}
    >
      <Rect
        width={objectItem.width}
        height={objectItem.height}
        fill="#f9fafb"
        stroke={strokeColor}
        strokeWidth={isSelected ? 3 : 1}
        dash={dash}
      />
      <Text
        text={data.label}
        width={objectItem.width}
        height={objectItem.height}
        align="center"
        verticalAlign="middle"
        fill="#4b5563"
      />
    </Group>
  );
}
