import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiClient } from "../api/client";
import type { Layer, Project } from "../api/types";

const layerTypes = [
  { label: "Background", value: 0 },
  { label: "Subject", value: 1 },
  { label: "Effect", value: 2 },
  { label: "Overlay", value: 3 },
  { label: "Reference", value: 4 }
];

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [type, setType] = useState(0);
  const [zIndex, setZIndex] = useState(0);
  const [opacity, setOpacity] = useState(1);
  const [visible, setVisible] = useState(true);

  const loadData = async () => {
    if (!projectId) {
      return;
    }

    try {
      setError(null);
      const [loadedProject, loadedLayers] = await Promise.all([
        apiClient.getProjectById(projectId),
        apiClient.getLayersByProjectId(projectId)
      ]);

      setProject(loadedProject);
      setLayers(loadedLayers);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    void loadData();
  }, [projectId]);

  const onCreateLayer = async (event: FormEvent) => {
    event.preventDefault();
    if (!projectId) {
      return;
    }

    try {
      setError(null);
      await apiClient.createLayer(projectId, { name, type, zIndex, opacity, visible });
      setName("");
      await loadData();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const onToggleVisibility = async (layer: Layer) => {
    try {
      setError(null);
      await apiClient.updateLayer(layer.id, {
        name: layer.name,
        type: layer.type,
        zIndex: layer.zIndex,
        opacity: layer.opacity,
        visible: !layer.visible
      });
      await loadData();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const onDeleteLayer = async (id: string) => {
    try {
      setError(null);
      await apiClient.deleteLayer(id);
      await loadData();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (!projectId) {
    return <main>Invalid project id.</main>;
  }

  return (
    <main>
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
        <p>Canvas/Editor Coming in Phase 2</p>
      </section>

      <section className="card">
        <h2>Create Layer</h2>
        <form onSubmit={onCreateLayer}>
          <input
            required
            placeholder="Layer name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <select value={type} onChange={(event) => setType(Number(event.target.value))}>
            {layerTypes.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <input
            required
            type="number"
            value={zIndex}
            onChange={(event) => setZIndex(Number(event.target.value))}
          />
          <input
            required
            type="number"
            step="0.1"
            min={0}
            max={1}
            value={opacity}
            onChange={(event) => setOpacity(Number(event.target.value))}
          />
          <label>
            <input
              type="checkbox"
              checked={visible}
              onChange={(event) => setVisible(event.target.checked)}
            />
            Visible
          </label>
          <button type="submit">Create Layer</button>
        </form>
      </section>

      <section className="card">
        <h2>Layers</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Z</th>
              <th>Opacity</th>
              <th>Visible</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {layers.map((layer) => (
              <tr key={layer.id}>
                <td>{layer.name}</td>
                <td>{layerTypes.find((x) => x.value === layer.type)?.label ?? layer.type}</td>
                <td>{layer.zIndex}</td>
                <td>{layer.opacity}</td>
                <td>{layer.visible ? "Yes" : "No"}</td>
                <td>
                  <button type="button" onClick={() => void onToggleVisibility(layer)}>
                    Toggle Visibility
                  </button>{" "}
                  <button type="button" onClick={() => void onDeleteLayer(layer.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {layers.length === 0 ? (
              <tr>
                <td colSpan={6}>No layers yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </main>
  );
}
