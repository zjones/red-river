import { useEffect, useState } from "react";
import { apiClient } from "../api/client";
import { CompositionObjectType, SemanticRole, type AnnotationType } from "../api/types";
import type { Project, CreateAnnotationRequest } from "../api/types";
import { getDefaultDataJson } from "../canvas/objectData";
import type {
  CanvasAnnotation,
  CanvasLayer,
  CanvasObject,
  CanvasProject,
  ObjectCreateInput
} from "../types/canvas";

type AnnotationInput = {
  type: AnnotationType;
  key: string | null;
  value: string;
};

type UseCanvasStateArgs = {
  project: Project | null;
  canvasWidth: number;
  canvasHeight: number;
};

type UseCanvasStateResult = {
  projects: CanvasProject[];
  layers: CanvasLayer[];
  selectedLayerId: string | null;
  objects: CanvasObject[];
  canvasObjects: CanvasObject[];
  selectedObjectId: string | null;
  selectedObjectAnnotations: CanvasAnnotation[];
  selectedLayerAnnotations: CanvasAnnotation[];
  error: string | null;
  selectLayer: (layerId: string | null) => void;
  createLayer: () => Promise<void>;
  moveLayerInProject: (layerId: string, direction: "forward" | "backward") => Promise<void>;
  updateLayerVisibility: (layerId: string, visible: boolean) => Promise<void>;
  selectObject: (objectId: string | null) => void;
  createObject: (input: ObjectCreateInput) => Promise<void>;
  updateObjectLocal: (objectId: string, updates: Partial<CanvasObject>) => void;
  updateObjectAndPersist: (objectId: string, updates: Partial<CanvasObject>) => Promise<void>;
  moveObjectInLayer: (objectId: string, direction: "forward" | "backward") => Promise<void>;
  deleteObject: (objectId: string) => Promise<void>;
  createLayerAnnotation: (input: AnnotationInput) => Promise<void>;
  createObjectAnnotation: (input: AnnotationInput) => Promise<void>;
  updateLayerAnnotation: (id: string, input: AnnotationInput) => Promise<void>;
  updateObjectAnnotation: (id: string, input: AnnotationInput) => Promise<void>;
  deleteLayerAnnotation: (id: string) => Promise<void>;
  deleteObjectAnnotation: (id: string) => Promise<void>;
};

const MIN_OBJECT_GAP = 20;

function createTempId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}

function getNextObjectPosition(
  objectCount: number,
  width: number,
  height: number,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  const maxX = Math.max(MIN_OBJECT_GAP, canvasWidth - width - MIN_OBJECT_GAP);
  const maxY = Math.max(MIN_OBJECT_GAP, canvasHeight - height - MIN_OBJECT_GAP);
  const offset = objectCount * 28;

  return {
    x: clamp(MIN_OBJECT_GAP + (offset % Math.max(1, maxX - MIN_OBJECT_GAP + 1)), MIN_OBJECT_GAP, maxX),
    y: clamp(MIN_OBJECT_GAP + (offset % Math.max(1, maxY - MIN_OBJECT_GAP + 1)), MIN_OBJECT_GAP, maxY)
  };
}

function toObjectPayload(objectItem: CanvasObject) {
  return {
    name: objectItem.name,
    semanticRole: objectItem.semanticRole,
    type: objectItem.type,
    x: objectItem.x,
    y: objectItem.y,
    width: objectItem.width,
    height: objectItem.height,
    rotation: objectItem.rotation,
    zIndex: objectItem.zIndex,
    visible: objectItem.visible,
    dataJson: objectItem.dataJson
  };
}

function isTempLayerId(layerId: string): boolean {
  return layerId.startsWith("layer-");
}

function isTempObjectId(objectId: string): boolean {
  return objectId.startsWith("object-");
}

export function useCanvasState({ project, canvasWidth, canvasHeight }: UseCanvasStateArgs): UseCanvasStateResult {
  const [projects, setProjects] = useState<CanvasProject[]>([]);
  const [layers, setLayers] = useState<CanvasLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [objects, setObjects] = useState<CanvasObject[]>([]);
  const [canvasObjects, setCanvasObjects] = useState<CanvasObject[]>([]);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [selectedObjectAnnotations, setSelectedObjectAnnotations] = useState<CanvasAnnotation[]>([]);
  const [selectedLayerAnnotations, setSelectedLayerAnnotations] = useState<CanvasAnnotation[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setProjects(project ? [project] : []);
  }, [project]);

  useEffect(() => {
    const projectId = project?.id;
    if (!projectId) {
      setLayers([]);
      setSelectedLayerId(null);
      setCanvasObjects([]);
      return;
    }

    let cancelled = false;
    const run = async () => {
      try {
        setError(null);
        const loadedLayers = await apiClient.getLayersByProjectId(projectId);
        if (cancelled) {
          return;
        }

        setLayers(loadedLayers);
        setSelectedLayerId((current) => {
          if (current && loadedLayers.some((layer) => layer.id === current)) {
            return current;
          }
          return loadedLayers[0]?.id ?? null;
        });
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message);
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [project?.id]);

  useEffect(() => {
    const visibleLayerIds = layers
      .filter((layer) => layer.visible && !isTempLayerId(layer.id))
      .map((layer) => layer.id);

    if (visibleLayerIds.length === 0) {
      setCanvasObjects([]);
      return;
    }

    let cancelled = false;
    const run = async () => {
      try {
        const objectsByLayer = await Promise.all(
          visibleLayerIds.map(async (layerId) => await apiClient.getObjectsByLayerId(layerId))
        );
        if (!cancelled) {
          setCanvasObjects(objectsByLayer.flat());
        }
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message);
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [layers]);

  useEffect(() => {
    const layerId = selectedLayerId;
    if (!layerId) {
      setObjects([]);
      setSelectedObjectId(null);
      setSelectedLayerAnnotations([]);
      setSelectedObjectAnnotations([]);
      return;
    }

    if (isTempLayerId(layerId)) {
      setObjects([]);
      setSelectedObjectId(null);
      setSelectedLayerAnnotations([]);
      setSelectedObjectAnnotations([]);
      return;
    }

    let cancelled = false;
    const run = async () => {
      try {
        setError(null);
        const [loadedObjects, loadedLayerAnnotations] = await Promise.all([
          apiClient.getObjectsByLayerId(layerId),
          apiClient.getLayerAnnotations(layerId)
        ]);

        if (cancelled) {
          return;
        }

        setObjects(loadedObjects);
        setSelectedLayerAnnotations(loadedLayerAnnotations);
        setSelectedObjectId(null);
        setSelectedObjectAnnotations([]);
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message);
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [selectedLayerId]);

  useEffect(() => {
    const objectId = selectedObjectId;
    if (!objectId) {
      setSelectedObjectAnnotations([]);
      return;
    }

    if (isTempObjectId(objectId)) {
      setSelectedObjectAnnotations([]);
      return;
    }

    let cancelled = false;
    const run = async () => {
      try {
        setError(null);
        const loadedAnnotations = await apiClient.getObjectAnnotations(objectId);
        if (!cancelled) {
          setSelectedObjectAnnotations(loadedAnnotations);
        }
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message);
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [selectedObjectId]);

  const selectLayer = (layerId: string | null) => {
    setSelectedLayerId(layerId);
  };

  const createLayer = async () => {
    if (!project) {
      return;
    }

    const now = new Date().toISOString();
    const nextZIndex = layers.length > 0 ? Math.max(...layers.map((layer) => layer.zIndex)) + 1 : 0;
    const tempId = createTempId("layer");
    const tempLayer: CanvasLayer = {
      id: tempId,
      projectId: project.id,
      name: `Layer ${layers.length + 1}`,
      type: 1,
      zIndex: nextZIndex,
      opacity: 1,
      visible: true,
      createdAtUtc: now,
      updatedAtUtc: now
    };

    setLayers((current) => [...current, tempLayer]);
    setSelectedLayerId(tempId);

    try {
      const created = await apiClient.createLayer(project.id, {
        name: tempLayer.name,
        type: tempLayer.type,
        zIndex: tempLayer.zIndex,
        opacity: tempLayer.opacity,
        visible: tempLayer.visible
      });
      setLayers((current) => current.map((layer) => (layer.id === tempId ? created : layer)));
      setSelectedLayerId(created.id);
    } catch (err) {
      setLayers((current) => current.filter((layer) => layer.id !== tempId));
      setSelectedLayerId(null);
      setError((err as Error).message);
    }
  };

  const updateLayerVisibility = async (layerId: string, visible: boolean) => {
    const currentLayer = layers.find((layer) => layer.id === layerId);
    if (!currentLayer) {
      return;
    }

    const previousLayers = layers;
    const nextLayer: CanvasLayer = { ...currentLayer, visible };
    setLayers((current) => current.map((layer) => (layer.id === layerId ? nextLayer : layer)));

    if (!visible) {
      setCanvasObjects((current) => current.filter((objectItem) => objectItem.layerId !== layerId));
    } else if (layerId === selectedLayerId && objects.length > 0) {
      setCanvasObjects((current) => {
        const withoutLayerObjects = current.filter((objectItem) => objectItem.layerId !== layerId);
        return [...withoutLayerObjects, ...objects];
      });
    }

    if (isTempLayerId(layerId)) {
      return;
    }

    try {
      const updated = await apiClient.updateLayer(layerId, {
        name: currentLayer.name,
        type: currentLayer.type,
        zIndex: currentLayer.zIndex,
        opacity: currentLayer.opacity,
        visible
      });

      setLayers((current) => current.map((layer) => (layer.id === layerId ? updated : layer)));
    } catch (err) {
      setLayers(previousLayers);
      setError((err as Error).message);
    }
  };

  const moveLayerInProject = async (layerId: string, direction: "forward" | "backward") => {
    const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);
    const sourceIndex = sortedLayers.findIndex((layer) => layer.id === layerId);
    if (sourceIndex < 0) {
      return;
    }

    const targetIndex = direction === "forward" ? sourceIndex + 1 : sourceIndex - 1;
    if (targetIndex < 0 || targetIndex >= sortedLayers.length) {
      return;
    }

    const reordered = [...sortedLayers];
    const [moved] = reordered.splice(sourceIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    const normalized = reordered.map((layer, index) => ({ ...layer, zIndex: index }));
    const byId = new Map(normalized.map((layer) => [layer.id, layer]));
    setLayers((current) => current.map((layer) => byId.get(layer.id) ?? layer));

    const persistedLayers = normalized.filter((layer) => !isTempLayerId(layer.id));
    try {
      await Promise.all(
        persistedLayers.map(
          async (layer) =>
            await apiClient.updateLayer(layer.id, {
              name: layer.name,
              type: layer.type,
              zIndex: layer.zIndex,
              opacity: layer.opacity,
              visible: layer.visible
            })
        )
      );
    } catch (err) {
      setError((err as Error).message);
      if (project?.id) {
        try {
          const refreshed = await apiClient.getLayersByProjectId(project.id);
          setLayers(refreshed);
        } catch {
          // Keep optimistic order if refresh fails.
        }
      }
    }
  };

  const selectObject = (objectId: string | null) => {
    setSelectedObjectId(objectId);
    if (!objectId) {
      return;
    }

    const selectedFromCanvas = canvasObjects.find((objectItem) => objectItem.id === objectId);
    if (selectedFromCanvas) {
      setSelectedLayerId(selectedFromCanvas.layerId);
      return;
    }

    const selectedFromLayer = objects.find((objectItem) => objectItem.id === objectId);
    if (selectedFromLayer) {
      setSelectedLayerId(selectedFromLayer.layerId);
    }
  };

  const createObject = async (input: ObjectCreateInput) => {
    if (!selectedLayerId) {
      return;
    }

    const now = new Date().toISOString();
    const nextZIndex = objects.length > 0 ? Math.max(...objects.map((item) => item.zIndex)) + 1 : 0;
    const position = getNextObjectPosition(objects.length, input.width, input.height, canvasWidth, canvasHeight);
    const tempId = createTempId("object");
    const tempObject: CanvasObject = {
      id: tempId,
      layerId: selectedLayerId,
      name: input.name,
      semanticRole: input.semanticRole,
      type: input.type,
      x: position.x,
      y: position.y,
      width: input.width,
      height: input.height,
      rotation: 0,
      zIndex: nextZIndex,
      visible: true,
      dataJson: input.dataJson,
      createdAtUtc: now,
      updatedAtUtc: now
    };

    setObjects((current) => [...current, tempObject]);
    const layerVisible = layers.find((layer) => layer.id === selectedLayerId)?.visible ?? false;
    if (layerVisible) {
      setCanvasObjects((current) => [...current, tempObject]);
    }
    setSelectedObjectId(tempId);

    try {
      const created = await apiClient.createObject(selectedLayerId, toObjectPayload(tempObject));
      setObjects((current) => current.map((item) => (item.id === tempId ? created : item)));
      setCanvasObjects((current) => current.map((item) => (item.id === tempId ? created : item)));
      setSelectedObjectId(created.id);
    } catch (err) {
      setObjects((current) => current.filter((item) => item.id !== tempId));
      setCanvasObjects((current) => current.filter((item) => item.id !== tempId));
      setSelectedObjectId(null);
      setError((err as Error).message);
    }
  };

  const updateObjectLocal = (objectId: string, updates: Partial<CanvasObject>) => {
    setObjects((current) => current.map((item) => (item.id === objectId ? { ...item, ...updates } : item)));
    setCanvasObjects((current) =>
      current.map((item) => (item.id === objectId ? { ...item, ...updates } : item))
    );
  };

  const updateObjectAndPersist = async (objectId: string, updates: Partial<CanvasObject>) => {
    const currentObject = objects.find((item) => item.id === objectId);
    if (!currentObject) {
      return;
    }

    const nextObject: CanvasObject = { ...currentObject, ...updates };
    setObjects((current) => current.map((item) => (item.id === objectId ? nextObject : item)));
    setCanvasObjects((current) => current.map((item) => (item.id === objectId ? nextObject : item)));

    if (isTempObjectId(nextObject.id)) {
      return;
    }

    try {
      const updated = await apiClient.updateObject(nextObject.id, toObjectPayload(nextObject));
      setObjects((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setCanvasObjects((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const moveObjectInLayer = async (objectId: string, direction: "forward" | "backward") => {
    const sortedObjects = [...objects].sort((a, b) => a.zIndex - b.zIndex);
    const sourceIndex = sortedObjects.findIndex((item) => item.id === objectId);
    if (sourceIndex < 0) {
      return;
    }

    const targetIndex = direction === "forward" ? sourceIndex + 1 : sourceIndex - 1;
    if (targetIndex < 0 || targetIndex >= sortedObjects.length) {
      return;
    }

    const reordered = [...sortedObjects];
    const [moved] = reordered.splice(sourceIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    const withNormalizedZ = reordered.map((item, index) => ({ ...item, zIndex: index }));
    const reorderedById = new Map(withNormalizedZ.map((item) => [item.id, item]));

    setObjects((current) => current.map((item) => reorderedById.get(item.id) ?? item));
    setCanvasObjects((current) => current.map((item) => reorderedById.get(item.id) ?? item));

    const persistedObjects = withNormalizedZ.filter((item) => !isTempObjectId(item.id));
    try {
      await Promise.all(
        persistedObjects.map(async (item) => await apiClient.updateObject(item.id, toObjectPayload(item)))
      );
    } catch (err) {
      setError((err as Error).message);
      if (selectedLayerId && !isTempLayerId(selectedLayerId)) {
        try {
          const refreshed = await apiClient.getObjectsByLayerId(selectedLayerId);
          setObjects(refreshed);
          const layerVisible = layers.find((layer) => layer.id === selectedLayerId)?.visible ?? false;
          if (layerVisible) {
            setCanvasObjects((current) => {
              const withoutLayer = current.filter((item) => item.layerId !== selectedLayerId);
              return [...withoutLayer, ...refreshed];
            });
          }
        } catch {
          // Keep optimistic order if refresh fails.
        }
      }
    }
  };

  const deleteObject = async (objectId: string) => {
    const toDelete = objects.find((item) => item.id === objectId);
    if (!toDelete) {
      return;
    }

    setObjects((current) => current.filter((item) => item.id !== objectId));
    setCanvasObjects((current) => current.filter((item) => item.id !== objectId));
    setSelectedObjectId((current) => (current === objectId ? null : current));
    setSelectedObjectAnnotations([]);

    if (isTempObjectId(objectId)) {
      return;
    }

    try {
      await apiClient.deleteObject(objectId);
    } catch (err) {
      setObjects((current) => [...current, toDelete].sort((a, b) => a.zIndex - b.zIndex));
      setCanvasObjects((current) => [...current, toDelete].sort((a, b) => a.zIndex - b.zIndex));
      setError((err as Error).message);
    }
  };

  const createLayerAnnotation = async (input: AnnotationInput) => {
    if (!selectedLayerId) {
      return;
    }

    const now = new Date().toISOString();
    const tempId = createTempId("layer-annotation");
    const temp: CanvasAnnotation = {
      id: tempId,
      layerId: selectedLayerId,
      compositionObjectId: null,
      type: input.type,
      key: input.key,
      value: input.value,
      createdAtUtc: now,
      updatedAtUtc: now
    };

    setSelectedLayerAnnotations((current) => [...current, temp]);

    try {
      const payload: CreateAnnotationRequest = {
        type: input.type,
        key: input.key,
        value: input.value
      };
      const created = await apiClient.createLayerAnnotation(selectedLayerId, payload);
      setSelectedLayerAnnotations((current) =>
        current.map((item) => (item.id === tempId ? created : item))
      );
    } catch (err) {
      setSelectedLayerAnnotations((current) => current.filter((item) => item.id !== tempId));
      setError((err as Error).message);
    }
  };

  const createObjectAnnotation = async (input: AnnotationInput) => {
    if (!selectedObjectId || selectedObjectId.startsWith("object-")) {
      return;
    }

    const now = new Date().toISOString();
    const tempId = createTempId("object-annotation");
    const temp: CanvasAnnotation = {
      id: tempId,
      layerId: null,
      compositionObjectId: selectedObjectId,
      type: input.type,
      key: input.key,
      value: input.value,
      createdAtUtc: now,
      updatedAtUtc: now
    };

    setSelectedObjectAnnotations((current) => [...current, temp]);

    try {
      const payload: CreateAnnotationRequest = {
        type: input.type,
        key: input.key,
        value: input.value
      };
      const created = await apiClient.createObjectAnnotation(selectedObjectId, payload);
      setSelectedObjectAnnotations((current) =>
        current.map((item) => (item.id === tempId ? created : item))
      );
    } catch (err) {
      setSelectedObjectAnnotations((current) => current.filter((item) => item.id !== tempId));
      setError((err as Error).message);
    }
  };

  const updateLayerAnnotation = async (id: string, input: AnnotationInput) => {
    const previous = selectedLayerAnnotations;
    setSelectedLayerAnnotations((current) =>
      current.map((item) => (item.id === id ? { ...item, ...input } : item))
    );

    if (id.startsWith("layer-annotation")) {
      return;
    }

    try {
      const updated = await apiClient.updateAnnotation(id, input);
      setSelectedLayerAnnotations((current) => current.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      setSelectedLayerAnnotations(previous);
      setError((err as Error).message);
    }
  };

  const updateObjectAnnotation = async (id: string, input: AnnotationInput) => {
    const previous = selectedObjectAnnotations;
    setSelectedObjectAnnotations((current) =>
      current.map((item) => (item.id === id ? { ...item, ...input } : item))
    );

    if (id.startsWith("object-annotation")) {
      return;
    }

    try {
      const updated = await apiClient.updateAnnotation(id, input);
      setSelectedObjectAnnotations((current) =>
        current.map((item) => (item.id === id ? updated : item))
      );
    } catch (err) {
      setSelectedObjectAnnotations(previous);
      setError((err as Error).message);
    }
  };

  const deleteLayerAnnotation = async (id: string) => {
    const existing = selectedLayerAnnotations.find((item) => item.id === id);
    if (!existing) {
      return;
    }

    setSelectedLayerAnnotations((current) => current.filter((item) => item.id !== id));
    if (id.startsWith("layer-annotation")) {
      return;
    }

    try {
      await apiClient.deleteAnnotation(id);
    } catch (err) {
      setSelectedLayerAnnotations((current) => [...current, existing]);
      setError((err as Error).message);
    }
  };

  const deleteObjectAnnotation = async (id: string) => {
    const existing = selectedObjectAnnotations.find((item) => item.id === id);
    if (!existing) {
      return;
    }

    setSelectedObjectAnnotations((current) => current.filter((item) => item.id !== id));
    if (id.startsWith("object-annotation")) {
      return;
    }

    try {
      await apiClient.deleteAnnotation(id);
    } catch (err) {
      setSelectedObjectAnnotations((current) => [...current, existing]);
      setError((err as Error).message);
    }
  };

  return {
    projects,
    layers,
    selectedLayerId,
    objects: [...objects].sort((a, b) => a.zIndex - b.zIndex),
    canvasObjects,
    selectedObjectId,
    selectedObjectAnnotations,
    selectedLayerAnnotations,
    error,
    selectLayer,
    createLayer,
    moveLayerInProject,
    updateLayerVisibility,
    selectObject,
    createObject,
    updateObjectLocal,
    updateObjectAndPersist,
    moveObjectInLayer,
    deleteObject,
    createLayerAnnotation,
    createObjectAnnotation,
    updateLayerAnnotation,
    updateObjectAnnotation,
    deleteLayerAnnotation,
    deleteObjectAnnotation
  };
}

export function getDefaultObjectInput(type: CompositionObjectType): ObjectCreateInput {
  if (type === CompositionObjectType.Text) {
    return {
      type,
      semanticRole: SemanticRole.Headline,
      name: "Text N",
      width: 300,
      height: 80,
      dataJson: getDefaultDataJson(type)
    };
  }

  if (type === CompositionObjectType.Placeholder) {
    return {
      type,
      semanticRole: SemanticRole.ReservedSpace,
      name: "Placeholder N",
      width: 200,
      height: 120,
      dataJson: getDefaultDataJson(type)
    };
  }

  if (type === CompositionObjectType.Image) {
    return {
      type,
      semanticRole: SemanticRole.Unknown,
      name: "Image N",
      width: 320,
      height: 240,
      dataJson: getDefaultDataJson(type)
    };
  }

  return {
    type,
    semanticRole: SemanticRole.Unknown,
    name: type === CompositionObjectType.Rectangle ? "Rectangle N" : "Ellipse N",
    width: 180,
    height: 120,
    dataJson: getDefaultDataJson(type)
  };
}
