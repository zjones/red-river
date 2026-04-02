import { useEffect, useRef } from "react";
import { Transformer } from "react-konva";
import type Konva from "konva";

type CanvasTransformerProps = {
  selectedObjectId: string | null;
};

export function CanvasTransformer({ selectedObjectId }: CanvasTransformerProps) {
  const transformerRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) {
      return;
    }

    if (!selectedObjectId) {
      transformer.nodes([]);
      transformer.getLayer()?.batchDraw();
      return;
    }

    const stage = transformer.getStage();
    const selectedNode = stage?.findOne(`#${selectedObjectId}`);
    transformer.nodes(selectedNode ? [selectedNode] : []);
    transformer.getLayer()?.batchDraw();
  }, [selectedObjectId]);

  if (!selectedObjectId) {
    return null;
  }

  return (
    <Transformer
      ref={transformerRef}
      rotateEnabled
      enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
      boundBoxFunc={(oldBox, newBox) => {
        if (newBox.width < 20 || newBox.height < 20) {
          return oldBox;
        }
        return newBox;
      }}
    />
  );
}
