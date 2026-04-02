export type LayerType = "Background" | "Subject" | "Effect" | "Overlay" | "Reference";

export enum CompositionObjectType {
  Rectangle = 0,
  Ellipse = 1,
  Text = 2,
  Placeholder = 3,
  Image = 4
}

export enum SemanticRole {
  Unknown = 0,
  Headline = 1,
  ReservedSpace = 2,
  Body = 3,
  Caption = 4,
  CallToAction = 5
}

export enum AnnotationType {
  Note = 0,
  Tag = 1,
  AiInstruction = 2
}

export interface Project {
  id: string;
  name: string;
  canvasWidth: number;
  canvasHeight: number;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface Layer {
  id: string;
  projectId: string;
  name: string;
  type: number;
  zIndex: number;
  opacity: number;
  visible: boolean;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface CreateProjectRequest {
  name: string;
  canvasWidth: number;
  canvasHeight: number;
}

export interface UpdateProjectRequest extends CreateProjectRequest {}

export interface CreateLayerRequest {
  name: string;
  type: number;
  zIndex: number;
  opacity: number;
  visible: boolean;
}

export interface UpdateLayerRequest extends CreateLayerRequest {}

export interface CompositionObject {
  id: string;
  layerId: string;
  name: string;
  semanticRole: SemanticRole;
  type: CompositionObjectType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  visible: boolean;
  dataJson: string;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface CreateCompositionObjectRequest {
  name: string;
  semanticRole: SemanticRole;
  type: CompositionObjectType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  visible: boolean;
  dataJson: string;
}

export interface UpdateCompositionObjectRequest extends CreateCompositionObjectRequest {}

export interface Annotation {
  id: string;
  layerId: string | null;
  compositionObjectId: string | null;
  type: AnnotationType;
  key: string | null;
  value: string;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface CreateAnnotationRequest {
  type: AnnotationType;
  key: string | null;
  value: string;
}

export interface UpdateAnnotationRequest extends CreateAnnotationRequest {}
