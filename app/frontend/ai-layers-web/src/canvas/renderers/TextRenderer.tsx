import type { KonvaEventObject } from "konva/lib/Node";
import { Text } from "react-konva";
import type { TextData } from "../../types/canvas";
import type { RendererProps } from "./types";

export function TextRenderer({
  objectItem,
  data,
  isSelected,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd
}: RendererProps<TextData>) {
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
    <Text
      id={objectItem.id}
      x={objectItem.x}
      y={objectItem.y}
      width={objectItem.width}
      height={objectItem.height}
      rotation={objectItem.rotation}
      visible={objectItem.visible}
      text={data.text}
      fontSize={data.fontSize}
      fontFamily={data.fontFamily}
      fontStyle={data.fontStyle}
      fill={data.fill}
      align={data.align}
      draggable
      stroke={isSelected ? "#2563eb" : undefined}
      strokeWidth={isSelected ? 1 : 0}
      onClick={() => onSelect(objectItem.id)}
      onTap={() => onSelect(objectItem.id)}
      onDragMove={(event) => onDragMove(objectItem.id, { x: event.target.x(), y: event.target.y() })}
      onDragEnd={(event) => onDragEnd(objectItem.id, { x: event.target.x(), y: event.target.y() })}
      onTransformEnd={handleTransformEnd}
    />
  );
}
