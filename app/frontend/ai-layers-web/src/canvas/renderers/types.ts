import type { CanvasObject } from "../../types/canvas";

export type RendererProps<TData> = {
  objectItem: CanvasObject;
  data: TData;
  isSelected: boolean;
  onSelect: (objectId: string) => void;
  onDragMove: (objectId: string, updates: Partial<CanvasObject>) => void;
  onDragEnd: (objectId: string, updates: Partial<CanvasObject>) => void;
  onTransformEnd: (objectId: string, updates: Partial<CanvasObject>) => void;
};
