import { useEffect, useMemo } from "react";
import { CanvasStage } from "../canvas/CanvasStage";
import { useCanvasState } from "../state/useCanvasState";

type CanvasEditorPageProps = {
  canvasWidth?: number;
  canvasHeight?: number;
};

const DEFAULT_LAYER_SIZE = 150;

export function CanvasEditorPage({ canvasWidth = 800, canvasHeight = 600 }: CanvasEditorPageProps) {
  const { layers, selectedLayerId, addLayer, updateLayer, removeLayer, reorderLayers, selectLayer } =
    useCanvasState();

  const selectedLayer = useMemo(
    () => layers.find((layer) => layer.id === selectedLayerId) ?? null,
    [layers, selectedLayerId]
  );

  const sortedLayers = useMemo(() => [...layers].sort((a, b) => b.zIndex - a.zIndex), [layers]);

  const onAddLayer = () => {
    const maxZIndex = layers.length > 0 ? Math.max(...layers.map((layer) => layer.zIndex)) : -1;
    const maxX = Math.max(20, canvasWidth - DEFAULT_LAYER_SIZE - 20);
    const maxY = Math.max(20, canvasHeight - DEFAULT_LAYER_SIZE - 20);
    const randomX = Math.round(20 + Math.random() * (maxX - 20));
    const randomY = Math.round(20 + Math.random() * (maxY - 20));

    addLayer({
      name: `Layer ${layers.length + 1}`,
      x: randomX,
      y: randomY,
      width: DEFAULT_LAYER_SIZE,
      height: DEFAULT_LAYER_SIZE,
      rotation: 0,
      opacity: 1,
      visible: true,
      zIndex: maxZIndex + 1
    });
  };

  const onBringForward = () => {
    if (!selectedLayer) {
      return;
    }
    reorderLayers(selectedLayer.id, selectedLayer.zIndex + 1);
  };

  const onSendBackward = () => {
    if (!selectedLayer) {
      return;
    }
    reorderLayers(selectedLayer.id, selectedLayer.zIndex - 1);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.key === "Delete" || event.key === "Backspace") && selectedLayerId) {
        removeLayer(selectedLayerId);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [removeLayer, selectedLayerId]);

  return (
    <section className="editor-shell">
      <aside className="editor-panel left-panel">
        <div className="panel-header">
          <h3>Layers</h3>
          <button type="button" onClick={onAddLayer}>
            Add Layer
          </button>
        </div>
        <ul className="layer-list">
          {sortedLayers.map((layer) => (
            <li key={layer.id}>
              <button
                type="button"
                className={layer.id === selectedLayerId ? "layer-item selected" : "layer-item"}
                onClick={() => selectLayer(layer.id)}
              >
                {layer.name}
              </button>
            </li>
          ))}
          {sortedLayers.length === 0 ? <li className="layer-empty">No layers yet.</li> : null}
        </ul>
      </aside>

      <div className="editor-canvas-wrap">
        <div className="canvas-frame">
          <CanvasStage
            width={canvasWidth}
            height={canvasHeight}
            layers={layers}
            selectedLayerId={selectedLayerId}
            onSelectLayer={selectLayer}
            onUpdateLayer={updateLayer}
          />
        </div>
      </div>

      <aside className="editor-panel right-panel">
        <h3>Properties</h3>
        {selectedLayer ? (
          <div className="properties">
            <p>Name: {selectedLayer.name}</p>
            <p>
              Position: {Math.round(selectedLayer.x)}, {Math.round(selectedLayer.y)}
            </p>
            <p>
              Size: {Math.round(selectedLayer.width)} x {Math.round(selectedLayer.height)}
            </p>
            <p>Rotation: {Math.round(selectedLayer.rotation)} deg</p>
            <div className="properties-actions">
              <button type="button" onClick={onBringForward}>
                Bring Forward
              </button>
              <button type="button" onClick={onSendBackward}>
                Send Backward
              </button>
              <button type="button" onClick={() => removeLayer(selectedLayer.id)}>
                Delete
              </button>
            </div>
          </div>
        ) : (
          <p>Select a layer to inspect it.</p>
        )}
      </aside>
    </section>
  );
}
