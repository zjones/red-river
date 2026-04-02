export type LayerType = "Background" | "Subject" | "Effect" | "Overlay" | "Reference";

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
