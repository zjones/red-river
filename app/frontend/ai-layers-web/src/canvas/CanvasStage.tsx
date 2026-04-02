import { Layer, Stage } from "react-konva";
import type { CanvasLayer } from "../types/canvas";
import { CanvasLayerItem } from "./CanvasLayerItem";
import { CanvasTransformer } from "./CanvasTransformer";

type CanvasStageProps = {
  width: number;
  height: number;
  layers: CanvasLayer[];
  selectedLayerId: string | null;
  onSelectLayer: (layerId: string | null) => void;
  onUpdateLayer: (layerId: string, updates: Partial<CanvasLayer>) => void;
};

export function CanvasStage({
  width,
  height,
  layers,
  selectedLayerId,
  onSelectLayer,
  onUpdateLayer
}: CanvasStageProps) {
  const orderedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <Stage
      width={width}
      height={height}
      className="canvas-stage"
      onMouseDown={(event) => {
        const clickedOnStage = event.target === event.target.getStage();
        if (clickedOnStage) {
          onSelectLayer(null);
        }
      }}
      onTouchStart={(event) => {
        const tappedOnStage = event.target === event.target.getStage();
        if (tappedOnStage) {
          onSelectLayer(null);
        }
      }}
    >
      <Layer>
        {orderedLayers.map((layer) => (
          <CanvasLayerItem
            key={layer.id}
            layer={layer}
            isSelected={selectedLayerId === layer.id}
            onSelect={onSelectLayer}
            onChange={onUpdateLayer}
          />
        ))}
        <CanvasTransformer selectedLayerId={selectedLayerId} />
      </Layer>
    </Stage>
  );
}
