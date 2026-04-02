import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiClient } from "../api/client";
import type { Project } from "../api/types";
import { CanvasEditorPage } from "./CanvasEditorPage";

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    if (!projectId) {
      return;
    }

    try {
      setError(null);
      const loadedProject = await apiClient.getProjectById(projectId);
      setProject(loadedProject);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    void loadData();
  }, [projectId]);

  if (!projectId) {
    return <main>Invalid project id.</main>;
  }

  return (
    <main className="project-detail-page">
      <p>
        <Link to="/">Back to Projects</Link>
      </p>

      <h1>Project Detail</h1>
      {error ? <p className="error">{error}</p> : null}

      <section className="card">
        <h2>{project?.name ?? "Loading..."}</h2>
        {project ? (
          <p>
            Canvas: {project.canvasWidth} x {project.canvasHeight}
          </p>
        ) : null}
        {project ? (
          <CanvasEditorPage
            project={project}
            canvasWidth={project.canvasWidth}
            canvasHeight={project.canvasHeight}
          />
        ) : (
          <p>Loading canvas editor...</p>
        )}
      </section>
    </main>
  );
}
