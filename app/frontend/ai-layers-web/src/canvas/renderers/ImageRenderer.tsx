import { useEffect, useState } from "react";
import type { KonvaEventObject } from "konva/lib/Node";
import { Image as KonvaImage, Rect, Text } from "react-konva";
import type { ImageData } from "../../types/canvas";
import type { RendererProps } from "./types";

export function ImageRenderer({
  objectItem,
  data,
  isSelected,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd
}: RendererProps<ImageData>) {
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!data.src) {
      setImageElement(null);
      return;
    }

    const nextImage = new window.Image();
    nextImage.crossOrigin = "anonymous";
    nextImage.onload = () => setImageElement(nextImage);
    nextImage.onerror = () => setImageElement(null);
    nextImage.src = data.src;
  }, [data.src]);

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
    <>
      {imageElement ? (
        <KonvaImage
          id={objectItem.id}
          x={objectItem.x}
          y={objectItem.y}
          width={objectItem.width}
          height={objectItem.height}
          rotation={objectItem.rotation}
          visible={objectItem.visible}
          image={imageElement}
          draggable
          stroke={isSelected ? "#2563eb" : undefined}
          strokeWidth={isSelected ? 2 : 0}
          onClick={() => onSelect(objectItem.id)}
          onTap={() => onSelect(objectItem.id)}
          onDragMove={(event) => onDragMove(objectItem.id, { x: event.target.x(), y: event.target.y() })}
          onDragEnd={(event) => onDragEnd(objectItem.id, { x: event.target.x(), y: event.target.y() })}
          onTransformEnd={handleTransformEnd}
        />
      ) : (
        <>
          <Rect
            id={objectItem.id}
            x={objectItem.x}
            y={objectItem.y}
            width={objectItem.width}
            height={objectItem.height}
            rotation={objectItem.rotation}
            visible={objectItem.visible}
            fill="#e5e7eb"
            stroke={isSelected ? "#2563eb" : "#9ca3af"}
            strokeWidth={isSelected ? 3 : 1}
            draggable
            onClick={() => onSelect(objectItem.id)}
            onTap={() => onSelect(objectItem.id)}
            onDragMove={(event) => onDragMove(objectItem.id, { x: event.target.x(), y: event.target.y() })}
            onDragEnd={(event) => onDragEnd(objectItem.id, { x: event.target.x(), y: event.target.y() })}
            onTransformEnd={handleTransformEnd}
          />
          <Text
            x={objectItem.x + 8}
            y={objectItem.y + 8}
            width={Math.max(20, objectItem.width - 16)}
            text="Image source not loaded"
            fill="#6b7280"
            fontSize={12}
          />
        </>
      )}
    </>
  );
}
