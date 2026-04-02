import type Konva from "konva";
import { useEffect, useMemo, useRef, useState } from "react";
import { apiClient } from "../api/client";
import {
  AnnotationType,
  CompositionObjectType,
  SemanticRole,
  type Project
} from "../api/types";
import { CanvasStage } from "../canvas/CanvasStage";
import { parseObjectData } from "../canvas/objectData";
import { getDefaultObjectInput, useCanvasState } from "../state/useCanvasState";
import type { CanvasAnnotation, CanvasObject } from "../types/canvas";

type CanvasEditorPageProps = {
  project: Project;
  canvasWidth?: number;
  canvasHeight?: number;
};

function annotationTypeLabel(type: AnnotationType): string {
  if (type === AnnotationType.Tag) {
    return "Tag";
  }
  if (type === AnnotationType.AiInstruction) {
    return "AiInstruction";
  }
  return "Note";
}

function semanticRoleLabel(role: SemanticRole): string {
  return SemanticRole[role] ?? "Unknown";
}

function objectTypeLabel(type: CompositionObjectType): string {
  return CompositionObjectType[type] ?? "Unknown";
}

type AnnotationDraft = {
  type: AnnotationType;
  key: string;
  value: string;
};

const defaultDraft: AnnotationDraft = {
  type: AnnotationType.Note,
  key: "",
  value: ""
};

function groupAnnotationsByType(annotations: CanvasAnnotation[]) {
  return annotations.reduce<Record<number, CanvasAnnotation[]>>((acc, annotation) => {
    const group = acc[annotation.type] ?? [];
    group.push(annotation);
    acc[annotation.type] = group;
    return acc;
  }, {});
}

function updateObjectData(objectItem: CanvasObject, updates: Record<string, unknown>): string {
  const parsed = parseObjectData(objectItem.type, objectItem.dataJson);
  return JSON.stringify({
    ...parsed,
    ...updates
  });
}

async function fileToDataUrl(file: File): Promise<string> {
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read image from clipboard."));
    reader.readAsDataURL(file);
  });
}

async function readImageDimensions(src: string): Promise<{ width: number; height: number }> {
  return await new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => reject(new Error("Unable to read pasted image dimensions."));
    image.src = src;
  });
}

function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function downloadDataUrl(filename: string, dataUrl: string): void {
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = filename;
  anchor.click();
}

export function CanvasEditorPage({ project, canvasWidth = 800, canvasHeight = 600 }: CanvasEditorPageProps) {
  const {
    projects,
    layers,
    selectedLayerId,
    objects,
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
  } = useCanvasState({ project, canvasWidth, canvasHeight });

  const [layerAnnotationDraft, setLayerAnnotationDraft] = useState<AnnotationDraft>(defaultDraft);
  const [objectAnnotationDraft, setObjectAnnotationDraft] = useState<AnnotationDraft>(defaultDraft);
  const stageRef = useRef<Konva.Stage | null>(null);

  const sortedLayers = useMemo(() => [...layers].sort((a, b) => b.zIndex - a.zIndex), [layers]);
  const layerZIndexById = useMemo(
    () => Object.fromEntries(layers.map((layer) => [layer.id, layer.zIndex])),
    [layers]
  );
  const selectedObject = useMemo(
    () =>
      objects.find((objectItem) => objectItem.id === selectedObjectId) ??
      canvasObjects.find((objectItem) => objectItem.id === selectedObjectId) ??
      null,
    [objects, canvasObjects, selectedObjectId]
  );
  const groupedLayerAnnotations = useMemo(
    () => groupAnnotationsByType(selectedLayerAnnotations),
    [selectedLayerAnnotations]
  );
  const groupedObjectAnnotations = useMemo(
    () => groupAnnotationsByType(selectedObjectAnnotations),
    [selectedObjectAnnotations]
  );

  const onCreateObject = async (type: CompositionObjectType) => {
    const defaultInput = getDefaultObjectInput(type);
    const countByType = objects.filter((objectItem) => objectItem.type === type).length + 1;
    await createObject({
      ...defaultInput,
      name: defaultInput.name.replace("N", `${countByType}`)
    });
  };

  useEffect(() => {
    const onPaste = async (event: ClipboardEvent) => {
      const clipboardItems = event.clipboardData?.items;
      if (!clipboardItems || !selectedLayerId) {
        return;
      }

      const imageItem = Array.from(clipboardItems).find((item) => item.type.startsWith("image/"));
      if (!imageItem) {
        return;
      }

      const file = imageItem.getAsFile();
      if (!file) {
        return;
      }

      event.preventDefault();

      try {
        const src = await fileToDataUrl(file);
        const dimensions = await readImageDimensions(src);
        const width = Math.max(80, Math.min(dimensions.width, Math.floor(canvasWidth * 0.75)));
        const height = Math.max(80, Math.min(dimensions.height, Math.floor(canvasHeight * 0.75)));
        const countByType = objects.filter((objectItem) => objectItem.type === CompositionObjectType.Image).length + 1;

        await createObject({
          type: CompositionObjectType.Image,
          semanticRole: SemanticRole.Unknown,
          name: `Image ${countByType}`,
          width,
          height,
          dataJson: JSON.stringify({ src })
        });
      } catch (err) {
        console.error(err);
      }
    };

    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [canvasHeight, canvasWidth, createObject, objects, selectedLayerId]);

  const onExportPrompt = async () => {
    const selectedLayer = layers.find((layer) => layer.id === selectedLayerId) ?? null;
    if (!selectedLayer) {
      return;
    }

    const persistedObjects = objects.filter((objectItem) => !objectItem.id.startsWith("object-"));
    const objectAnnotationEntries = await Promise.all(
      persistedObjects.map(async (objectItem) => {
        try {
          const annotations = await apiClient.getObjectAnnotations(objectItem.id);
          return [objectItem.id, annotations] as const;
        } catch {
          return [objectItem.id, []] as const;
        }
      })
    );

    const promptPayload = {
      project,
      selectedLayer,
      objects: persistedObjects.map((objectItem) => ({
        ...objectItem,
        data: parseObjectData(objectItem.type, objectItem.dataJson)
      })),
      layerAnnotations: selectedLayerAnnotations,
      objectAnnotationsByObjectId: Object.fromEntries(objectAnnotationEntries)
    };

    const promptText = [
      "Use this composition payload to generate a render preview.",
      "Preserve object geometry, semantic roles, and annotation intent.",
      "",
      JSON.stringify(promptPayload, null, 2)
    ].join("\n");

    downloadTextFile(`composition-prompt-${project.id}.txt`, promptText);

    try {
      await navigator.clipboard.writeText(promptText);
    } catch {
      // Clipboard might be blocked; file export still succeeds.
    }
  };

  const onExportCompositeImage = () => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }

    const dataUrl = stage.toDataURL({ pixelRatio: 2 });
    downloadDataUrl(`composition-${project.id}.png`, dataUrl);
  };

  return (
    <section className="editor-shell">
      <aside className="editor-panel left-panel">
        <div className="panel-header">
          <h3>Layers</h3>
          <button type="button" onClick={() => void createLayer()}>
            Add Layer
          </button>
        </div>
        <p className="hint">Projects in scope: {projects.length}</p>
        <ul className="layer-list">
          {sortedLayers.map((layer) => (
            <li key={layer.id} className="layer-row">
              <button
                type="button"
                className={layer.id === selectedLayerId ? "layer-item selected" : "layer-item"}
                onClick={() => selectLayer(layer.id)}
              >
                {layer.name} ({layer.zIndex})
              </button>
              <div className="order-actions">
                <button type="button" onClick={() => void moveLayerInProject(layer.id, "backward")}>
                  -
                </button>
                <button type="button" onClick={() => void moveLayerInProject(layer.id, "forward")}>
                  +
                </button>
              </div>
              <label className="layer-visible-toggle">
                <input
                  type="checkbox"
                  checked={layer.visible}
                  onChange={(event) => void updateLayerVisibility(layer.id, event.target.checked)}
                />
                Visible
              </label>
            </li>
          ))}
          {sortedLayers.length === 0 ? <li className="layer-empty">No layers yet.</li> : null}
        </ul>

        <div className="section-divider" />
        <h4>Create Object</h4>
        <div className="button-grid">
          <button type="button" onClick={() => void onCreateObject(CompositionObjectType.Rectangle)}>
            Rectangle
          </button>
          <button type="button" onClick={() => void onCreateObject(CompositionObjectType.Ellipse)}>
            Ellipse
          </button>
          <button type="button" onClick={() => void onCreateObject(CompositionObjectType.Text)}>
            Text
          </button>
          <button type="button" onClick={() => void onCreateObject(CompositionObjectType.Placeholder)}>
            Placeholder
          </button>
          <button type="button" onClick={() => void onCreateObject(CompositionObjectType.Image)}>
            Image
          </button>
        </div>
        <p className="hint">Paste image with Ctrl+V to add it.</p>

        <div className="section-divider" />
        <h4>Export</h4>
        <div className="button-grid">
          <button type="button" onClick={() => void onExportPrompt()}>
            Export Prompt
          </button>
          <button type="button" onClick={onExportCompositeImage}>
            Export Image
          </button>
        </div>

        <div className="section-divider" />
        <h4>Objects</h4>
        <ul className="layer-list">
          {objects
            .slice()
            .sort((a, b) => b.zIndex - a.zIndex)
            .map((objectItem) => (
              <li key={objectItem.id} className="object-row">
                <button
                  type="button"
                  className={objectItem.id === selectedObjectId ? "layer-item selected" : "layer-item"}
                  onClick={() => selectObject(objectItem.id)}
                >
                  {objectItem.name} - {objectTypeLabel(objectItem.type)} /{" "}
                  {semanticRoleLabel(objectItem.semanticRole)}
                </button>
                <div className="order-actions">
                  <button type="button" onClick={() => void moveObjectInLayer(objectItem.id, "backward")}>
                    -
                  </button>
                  <button type="button" onClick={() => void moveObjectInLayer(objectItem.id, "forward")}>
                    +
                  </button>
                </div>
              </li>
            ))}
          {objects.length === 0 ? <li className="layer-empty">No objects in selected layer.</li> : null}
        </ul>
      </aside>

      <div className="editor-canvas-wrap">
        <div className="canvas-frame">
          <CanvasStage
            width={canvasWidth}
            height={canvasHeight}
            objects={canvasObjects}
            selectedObjectId={selectedObjectId}
            onSelectObject={selectObject}
            onObjectDragMove={updateObjectLocal}
            onObjectDragEnd={(id, updates) => void updateObjectAndPersist(id, updates)}
            onObjectTransformEnd={(id, updates) => void updateObjectAndPersist(id, updates)}
            layerZIndexById={layerZIndexById}
            stageRef={stageRef}
          />
        </div>
      </div>

      <aside className="editor-panel right-panel">
        <h3>Properties & Annotations</h3>
        {error ? <p className="error">{error}</p> : null}

        {selectedObject ? (
          <div className="properties">
            <h4>Selected Object</h4>
            <label>
              Name
              <input
                value={selectedObject.name}
                onChange={(event) => updateObjectLocal(selectedObject.id, { name: event.target.value })}
                onBlur={() => void updateObjectAndPersist(selectedObject.id, { name: selectedObject.name })}
              />
            </label>
            <label>
              Semantic Role
              <select
                value={selectedObject.semanticRole}
                onChange={(event) =>
                  void updateObjectAndPersist(selectedObject.id, {
                    semanticRole: Number(event.target.value) as SemanticRole
                  })
                }
              >
                {Object.values(SemanticRole)
                  .filter((value) => typeof value === "number")
                  .map((value) => (
                    <option key={value} value={value}>
                      {semanticRoleLabel(value as SemanticRole)}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              X
              <input
                type="number"
                value={Math.round(selectedObject.x)}
                onChange={(event) =>
                  updateObjectLocal(selectedObject.id, { x: Number(event.target.value) })
                }
                onBlur={() => void updateObjectAndPersist(selectedObject.id, { x: selectedObject.x })}
              />
            </label>
            <label>
              Y
              <input
                type="number"
                value={Math.round(selectedObject.y)}
                onChange={(event) =>
                  updateObjectLocal(selectedObject.id, { y: Number(event.target.value) })
                }
                onBlur={() => void updateObjectAndPersist(selectedObject.id, { y: selectedObject.y })}
              />
            </label>
            <label>
              Width
              <input
                type="number"
                value={Math.round(selectedObject.width)}
                onChange={(event) =>
                  updateObjectLocal(selectedObject.id, { width: Math.max(20, Number(event.target.value)) })
                }
                onBlur={() =>
                  void updateObjectAndPersist(selectedObject.id, { width: selectedObject.width })
                }
              />
            </label>
            <label>
              Height
              <input
                type="number"
                value={Math.round(selectedObject.height)}
                onChange={(event) =>
                  updateObjectLocal(selectedObject.id, { height: Math.max(20, Number(event.target.value)) })
                }
                onBlur={() =>
                  void updateObjectAndPersist(selectedObject.id, { height: selectedObject.height })
                }
              />
            </label>
            <label>
              Rotation
              <input
                type="number"
                value={Math.round(selectedObject.rotation)}
                onChange={(event) =>
                  updateObjectLocal(selectedObject.id, { rotation: Number(event.target.value) })
                }
                onBlur={() =>
                  void updateObjectAndPersist(selectedObject.id, { rotation: selectedObject.rotation })
                }
              />
            </label>

            {selectedObject.type === CompositionObjectType.Text ? (
              <>
                <label>
                  Text
                  <input
                    value={parseObjectData(selectedObject.type, selectedObject.dataJson).text}
                    onChange={(event) =>
                      void updateObjectAndPersist(selectedObject.id, {
                        dataJson: updateObjectData(selectedObject, { text: event.target.value })
                      })
                    }
                  />
                </label>
                <label>
                  Font Size
                  <input
                    type="number"
                    value={parseObjectData(selectedObject.type, selectedObject.dataJson).fontSize}
                    onChange={(event) =>
                      void updateObjectAndPersist(selectedObject.id, {
                        dataJson: updateObjectData(selectedObject, { fontSize: Number(event.target.value) })
                      })
                    }
                  />
                </label>
              </>
            ) : null}

            {selectedObject.type === CompositionObjectType.Placeholder ? (
              <label>
                Label
                <input
                  value={parseObjectData(selectedObject.type, selectedObject.dataJson).label}
                  onChange={(event) =>
                    void updateObjectAndPersist(selectedObject.id, {
                      dataJson: updateObjectData(selectedObject, { label: event.target.value })
                    })
                  }
                />
              </label>
            ) : null}

            {selectedObject.type === CompositionObjectType.Image ? (
              <label>
                Image Source (URL or data URI)
                <input
                  value={parseObjectData(selectedObject.type, selectedObject.dataJson).src}
                  onChange={(event) =>
                    void updateObjectAndPersist(selectedObject.id, {
                      dataJson: updateObjectData(selectedObject, { src: event.target.value })
                    })
                  }
                />
              </label>
            ) : null}

            <div className="properties-actions">
              <button type="button" onClick={() => void moveObjectInLayer(selectedObject.id, "backward")}>
                Send Backward
              </button>
              <button type="button" onClick={() => void moveObjectInLayer(selectedObject.id, "forward")}>
                Bring Forward
              </button>
              <button type="button" onClick={() => void deleteObject(selectedObject.id)}>
                Delete Object
              </button>
            </div>
          </div>
        ) : (
          <p>Select an object to edit visual and semantic properties.</p>
        )}

        <div className="section-divider" />
        <h4>Layer Annotations</h4>
        <AnnotationGroups
          groups={groupedLayerAnnotations}
          onUpdate={updateLayerAnnotation}
          onDelete={deleteLayerAnnotation}
        />
        <AnnotationEditor
          draft={layerAnnotationDraft}
          onDraftChange={setLayerAnnotationDraft}
          onCreate={async () => {
            await createLayerAnnotation({
              type: layerAnnotationDraft.type,
              key: layerAnnotationDraft.key.trim() || null,
              value: layerAnnotationDraft.value.trim()
            });
            setLayerAnnotationDraft(defaultDraft);
          }}
        />

        <div className="section-divider" />
        <h4>Object Annotations</h4>
        <AnnotationGroups
          groups={groupedObjectAnnotations}
          onUpdate={updateObjectAnnotation}
          onDelete={deleteObjectAnnotation}
        />
        <AnnotationEditor
          draft={objectAnnotationDraft}
          onDraftChange={setObjectAnnotationDraft}
          onCreate={async () => {
            await createObjectAnnotation({
              type: objectAnnotationDraft.type,
              key: objectAnnotationDraft.key.trim() || null,
              value: objectAnnotationDraft.value.trim()
            });
            setObjectAnnotationDraft(defaultDraft);
          }}
        />
      </aside>
    </section>
  );
}

type AnnotationGroupsProps = {
  groups: Record<number, CanvasAnnotation[]>;
  onUpdate: (id: string, input: { type: AnnotationType; key: string | null; value: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

function AnnotationGroups({ groups, onUpdate, onDelete }: AnnotationGroupsProps) {
  const groupEntries = Object.entries(groups);
  if (groupEntries.length === 0) {
    return <p className="hint">No annotations.</p>;
  }

  return (
    <div className="annotation-groups">
      {groupEntries.map(([typeValue, annotations]) => {
        const type = Number(typeValue) as AnnotationType;
        return (
          <div key={type} className="annotation-group">
            <h5>{annotationTypeLabel(type)}</h5>
            {annotations.map((annotation) => (
              <div
                key={annotation.id}
                className={
                  annotation.type === AnnotationType.AiInstruction
                    ? "annotation-row ai-annotation"
                    : "annotation-row"
                }
              >
                <p className="annotation-type">{annotationTypeLabel(annotation.type)}</p>
                <input
                  defaultValue={annotation.key ?? ""}
                  placeholder="key (optional)"
                  onBlur={(event) =>
                    void onUpdate(annotation.id, {
                      type: annotation.type,
                      key: event.target.value.trim() || null,
                      value: annotation.value
                    })
                  }
                />
                <textarea
                  defaultValue={annotation.value}
                  rows={2}
                  onBlur={(event) =>
                    void onUpdate(annotation.id, {
                      type: annotation.type,
                      key: annotation.key,
                      value: event.target.value
                    })
                  }
                />
                <button type="button" onClick={() => void onDelete(annotation.id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

type AnnotationEditorProps = {
  draft: AnnotationDraft;
  onDraftChange: (draft: AnnotationDraft) => void;
  onCreate: () => Promise<void>;
};

function AnnotationEditor({ draft, onDraftChange, onCreate }: AnnotationEditorProps) {
  return (
    <div className="annotation-editor">
      <select
        value={draft.type}
        onChange={(event) =>
          onDraftChange({
            ...draft,
            type: Number(event.target.value) as AnnotationType
          })
        }
      >
        <option value={AnnotationType.Note}>Note</option>
        <option value={AnnotationType.Tag}>Tag</option>
        <option value={AnnotationType.AiInstruction}>AiInstruction</option>
      </select>
      <input
        value={draft.key}
        placeholder="Key (optional)"
        onChange={(event) => onDraftChange({ ...draft, key: event.target.value })}
      />
      <textarea
        value={draft.value}
        placeholder="Value"
        rows={2}
        onChange={(event) => onDraftChange({ ...draft, value: event.target.value })}
      />
      <button type="button" disabled={!draft.value.trim()} onClick={() => void onCreate()}>
        Add Annotation
      </button>
    </div>
  );
}
