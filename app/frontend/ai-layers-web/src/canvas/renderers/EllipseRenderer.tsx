import type { KonvaEventObject } from "konva/lib/Node";
import { Ellipse } from "react-konva";
import type { EllipseData } from "../../types/canvas";
import type { RendererProps } from "./types";

export function EllipseRenderer({
  objectItem,
  data,
  isSelected,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd
}: RendererProps<EllipseData>) {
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
      width: Math.max(20, (node.width() * scaleX) / 2 * 2),
      height: Math.max(20, (node.height() * scaleY) / 2 * 2)
    });
  };

  return (
    <Ellipse
      id={objectItem.id}
      x={objectItem.x + objectItem.width / 2}
      y={objectItem.y + objectItem.height / 2}
      radiusX={objectItem.width / 2}
      radiusY={objectItem.height / 2}
      rotation={objectItem.rotation}
      visible={objectItem.visible}
      draggable
      fill={data.fill}
      stroke={isSelected ? "#2563eb" : data.stroke ?? "#16a34a"}
      strokeWidth={isSelected ? 3 : data.strokeWidth ?? 1}
      onClick={() => onSelect(objectItem.id)}
      onTap={() => onSelect(objectItem.id)}
      onDragMove={(event) =>
        onDragMove(objectItem.id, {
          x: event.target.x() - objectItem.width / 2,
          y: event.target.y() - objectItem.height / 2
        })
      }
      onDragEnd={(event) =>
        onDragEnd(objectItem.id, {
          x: event.target.x() - objectItem.width / 2,
          y: event.target.y() - objectItem.height / 2
        })
      }
      onTransformEnd={handleTransformEnd}
    />
  );
}
