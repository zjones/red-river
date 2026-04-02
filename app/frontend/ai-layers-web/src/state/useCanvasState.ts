import { useMemo, useState } from "react";
import type { CanvasLayer } from "../types/canvas";

type AddLayerInput = Omit<CanvasLayer, "id"> & { id?: string };
type UpdateLayerInput = Partial<Omit<CanvasLayer, "id">>;

type UseCanvasStateResult = {
  layers: CanvasLayer[];
  selectedLayerId: string | null;
  addLayer: (input: AddLayerInput) => string;
  updateLayer: (layerId: string, updates: UpdateLayerInput) => void;
  removeLayer: (layerId: string) => void;
  selectLayer: (layerId: string | null) => void;
  reorderLayers: (layerId: string, nextZIndex: number) => void;
};

const createLayerId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `layer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

export function useCanvasState(initialLayers: CanvasLayer[] = []): UseCanvasStateResult {
  const [layers, setLayers] = useState<CanvasLayer[]>(initialLayers);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  const addLayer = (input: AddLayerInput) => {
    const id = input.id ?? createLayerId();
    setLayers((currentLayers) => [...currentLayers, { ...input, id }]);
    return id;
  };

  const updateLayer = (layerId: string, updates: UpdateLayerInput) => {
    setLayers((currentLayers) =>
      currentLayers.map((layer) => (layer.id === layerId ? { ...layer, ...updates } : layer))
    );
  };

  const removeLayer = (layerId: string) => {
    setLayers((currentLayers) => currentLayers.filter((layer) => layer.id !== layerId));
    setSelectedLayerId((currentId) => (currentId === layerId ? null : currentId));
  };

  const selectLayer = (layerId: string | null) => {
    setSelectedLayerId(layerId);
  };

  const reorderLayers = (layerId: string, nextZIndex: number) => {
    setLayers((currentLayers) => {
      const layerToMove = currentLayers.find((layer) => layer.id === layerId);
      if (!layerToMove) {
        return currentLayers;
      }

      const otherLayers = currentLayers
        .filter((layer) => layer.id !== layerId)
        .sort((a, b) => a.zIndex - b.zIndex);

      const boundedIndex = Math.max(0, Math.min(nextZIndex, otherLayers.length));
      otherLayers.splice(boundedIndex, 0, { ...layerToMove, zIndex: boundedIndex });

      return otherLayers.map((layer, index) => ({ ...layer, zIndex: index }));
    });
  };

  return useMemo(
    () => ({
      layers,
      selectedLayerId,
      addLayer,
      updateLayer,
      removeLayer,
      selectLayer,
      reorderLayers
    }),
    [layers, selectedLayerId]
  );
}
