import { CompositionObjectType } from "../api/types";
import type {
  EllipseData,
  ImageData,
  ObjectDataByType,
  ParsedObjectData,
  PlaceholderData,
  RectangleData,
  TextData
} from "../types/canvas";

const defaultRectangleData: RectangleData = {
  fill: "#60a5fa",
  stroke: "#1d4ed8",
  strokeWidth: 1
};

const defaultEllipseData: EllipseData = {
  fill: "#86efac",
  stroke: "#16a34a",
  strokeWidth: 1
};

const defaultTextData: TextData = {
  text: "New Text",
  fontSize: 32,
  fontFamily: "Inter",
  fontStyle: "normal",
  fill: "#111111",
  align: "left"
};

const defaultPlaceholderData: PlaceholderData = {
  label: "Placeholder",
  borderStyle: "dashed"
};

const defaultImageData: ImageData = {
  src: ""
};

export function getDefaultDataJson(type: CompositionObjectType): string {
  if (type === CompositionObjectType.Rectangle) {
    return JSON.stringify(defaultRectangleData);
  }
  if (type === CompositionObjectType.Ellipse) {
    return JSON.stringify(defaultEllipseData);
  }
  if (type === CompositionObjectType.Text) {
    return JSON.stringify(defaultTextData);
  }
  if (type === CompositionObjectType.Placeholder) {
    return JSON.stringify(defaultPlaceholderData);
  }
  return JSON.stringify(defaultImageData);
}

export function parseObjectData<T extends CompositionObjectType>(
  type: T,
  dataJson: string
): ParsedObjectData<T> {
  try {
    const parsed = JSON.parse(dataJson) as Partial<ObjectDataByType[T]>;
    return normalizeObjectData(type, parsed);
  } catch {
    return normalizeObjectData(type, {});
  }
}

function normalizeObjectData<T extends CompositionObjectType>(
  type: T,
  parsed: Partial<ObjectDataByType[T]>
): ParsedObjectData<T> {
  if (type === CompositionObjectType.Rectangle) {
    return {
      ...defaultRectangleData,
      ...parsed
    } as ParsedObjectData<T>;
  }

  if (type === CompositionObjectType.Ellipse) {
    return {
      ...defaultEllipseData,
      ...parsed
    } as ParsedObjectData<T>;
  }

  if (type === CompositionObjectType.Text) {
    return {
      ...defaultTextData,
      ...parsed
    } as ParsedObjectData<T>;
  }

  if (type === CompositionObjectType.Placeholder) {
    return {
      ...defaultPlaceholderData,
      ...parsed
    } as ParsedObjectData<T>;
  }

  return {
    ...defaultImageData,
    ...parsed
  } as ParsedObjectData<T>;
}
