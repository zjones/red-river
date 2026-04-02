import type {
  CreateLayerRequest,
  CreateProjectRequest,
  Layer,
  Project,
  UpdateLayerRequest,
  UpdateProjectRequest
} from "./types";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5166";

interface ApiErrorResponse {
  message?: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    ...init
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = (await response.json()) as ApiErrorResponse;
      if (data.message) {
        message = data.message;
      }
    } catch {
      // Ignore parse errors and keep fallback message.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  getProjects: () => request<Project[]>("/api/projects"),
  getProjectById: (id: string) => request<Project>(`/api/projects/${id}`),
  createProject: (payload: CreateProjectRequest) =>
    request<Project>("/api/projects", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateProject: (id: string, payload: UpdateProjectRequest) =>
    request<Project>(`/api/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteProject: (id: string) =>
    request<void>(`/api/projects/${id}`, {
      method: "DELETE"
    }),
  getLayersByProjectId: (projectId: string) =>
    request<Layer[]>(`/api/projects/${projectId}/layers`),
  createLayer: (projectId: string, payload: CreateLayerRequest) =>
    request<Layer>(`/api/projects/${projectId}/layers`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateLayer: (id: string, payload: UpdateLayerRequest) =>
    request<Layer>(`/api/layers/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteLayer: (id: string) =>
    request<void>(`/api/layers/${id}`, {
      method: "DELETE"
    })
};
