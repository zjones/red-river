import type {
  Annotation,
  CompositionObject,
  CompositionObjectType,
  Layer,
  Project,
  SemanticRole
} from "../api/types";

export type CanvasProject = Project;
export type CanvasLayer = Layer;
export type CanvasObject = CompositionObject;
export type CanvasAnnotation = Annotation;

export type RectangleData = {
  fill: string;
  stroke?: string;
  strokeWidth?: number;
};

export type EllipseData = {
  fill: string;
  stroke?: string;
  strokeWidth?: number;
};

export type TextData = {
  text: string;
  fontSize: number;
  fontFamily: string;
  fontStyle: string;
  fill: string;
  align: "left" | "center" | "right";
};

export type PlaceholderData = {
  label: string;
  borderStyle: "solid" | "dashed";
};

export type ImageData = {
  src: string;
};

export type ObjectDataByType = {
  [CompositionObjectType.Rectangle]: RectangleData;
  [CompositionObjectType.Ellipse]: EllipseData;
  [CompositionObjectType.Text]: TextData;
  [CompositionObjectType.Placeholder]: PlaceholderData;
  [CompositionObjectType.Image]: ImageData;
};

export type ParsedObjectData<T extends CompositionObjectType> = ObjectDataByType[T];

export type ObjectCreateInput = {
  type: CompositionObjectType;
  semanticRole: SemanticRole;
  name: string;
  width: number;
  height: number;
  dataJson: string;
};
