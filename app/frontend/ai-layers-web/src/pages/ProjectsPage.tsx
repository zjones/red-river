import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../api/client";
import type { Project } from "../api/types";

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [canvasWidth, setCanvasWidth] = useState(1920);
  const [canvasHeight, setCanvasHeight] = useState(1080);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = async () => {
    try {
      setError(null);
      setProjects(await apiClient.getProjects());
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    void loadProjects();
  }, []);

  const onCreateProject = async (event: FormEvent) => {
    event.preventDefault();
    try {
      setError(null);
      await apiClient.createProject({
        name,
        canvasWidth,
        canvasHeight
      });

      setName("");
      await loadProjects();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const onDeleteProject = async (id: string) => {
    try {
      setError(null);
      await apiClient.deleteProject(id);
      await loadProjects();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <main>
      <h1>Projects</h1>
      <p>Manage your layered presentation projects.</p>

      {error ? <p className="error">{error}</p> : null}

      <section className="card">
        <h2>Create Project</h2>
        <form onSubmit={onCreateProject}>
          <input
            required
            placeholder="Project name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <input
            required
            type="number"
            min={1}
            value={canvasWidth}
            onChange={(event) => setCanvasWidth(Number(event.target.value))}
          />
          <input
            required
            type="number"
            min={1}
            value={canvasHeight}
            onChange={(event) => setCanvasHeight(Number(event.target.value))}
          />
          <button type="submit">Create</button>
        </form>
      </section>

      <section className="card">
        <h2>Existing Projects</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Canvas</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id}>
                <td>
                  <Link to={`/projects/${project.id}`}>{project.name}</Link>
                </td>
                <td>
                  {project.canvasWidth} x {project.canvasHeight}
                </td>
                <td>{new Date(project.updatedAtUtc).toLocaleString()}</td>
                <td>
                  <button type="button" onClick={() => void onDeleteProject(project.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {projects.length === 0 ? (
              <tr>
                <td colSpan={4}>No projects yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </main>
  );
}
