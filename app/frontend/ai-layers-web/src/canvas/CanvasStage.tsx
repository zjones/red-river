import type Konva from "konva";
import { Layer, Stage } from "react-konva";
import type { RefObject } from "react";
import type { CanvasObject } from "../types/canvas";
import { CompositionObjectNode } from "./CompositionObjectNode";
import { CanvasTransformer } from "./CanvasTransformer";

type CanvasStageProps = {
  width: number;
  height: number;
  objects: CanvasObject[];
  selectedObjectId: string | null;
  onSelectObject: (objectId: string | null) => void;
  onObjectDragMove: (objectId: string, updates: Partial<CanvasObject>) => void;
  onObjectDragEnd: (objectId: string, updates: Partial<CanvasObject>) => void;
  onObjectTransformEnd: (objectId: string, updates: Partial<CanvasObject>) => void;
  layerZIndexById: Record<string, number>;
  stageRef?: RefObject<Konva.Stage | null>;
};

export function CanvasStage({
  width,
  height,
  objects,
  selectedObjectId,
  onSelectObject,
  onObjectDragMove,
  onObjectDragEnd,
  onObjectTransformEnd,
  layerZIndexById,
  stageRef
}: CanvasStageProps) {
  const orderedObjects = [...objects].sort((a, b) => {
    const layerDiff = (layerZIndexById[a.layerId] ?? 0) - (layerZIndexById[b.layerId] ?? 0);
    if (layerDiff !== 0) {
      return layerDiff;
    }
    return a.zIndex - b.zIndex;
  });

  return (
    <Stage
      ref={stageRef}
      width={width}
      height={height}
      className="canvas-stage"
      onMouseDown={(event) => {
        const clickedOnStage = event.target === event.target.getStage();
        if (clickedOnStage) {
          onSelectObject(null);
        }
      }}
      onTouchStart={(event) => {
        const tappedOnStage = event.target === event.target.getStage();
        if (tappedOnStage) {
          onSelectObject(null);
        }
      }}
    >
      <Layer>
        {orderedObjects.map((objectItem) => (
          <CompositionObjectNode
            key={objectItem.id}
            objectItem={objectItem}
            isSelected={selectedObjectId === objectItem.id}
            onSelect={onSelectObject}
            onDragMove={onObjectDragMove}
            onDragEnd={onObjectDragEnd}
            onTransformEnd={onObjectTransformEnd}
          />
        ))}
        <CanvasTransformer selectedObjectId={selectedObjectId} />
      </Layer>
    </Stage>
  );
}
