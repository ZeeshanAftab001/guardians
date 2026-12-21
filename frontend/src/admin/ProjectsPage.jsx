import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import Button from "../components/ui/Button";

const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40";
const badge = "rounded-full px-2 py-0.5 text-xs font-semibold";

export default function ProjectsPage() {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/admin/projects").then(setProjects).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function move(index, direction) {
    const target = index + direction;
    const next = [...projects];
    [next[index], next[target]] = [next[target], next[index]];
    setProjects(next);
    try {
      await api("/admin/projects/reorder", { method: "POST", body: { ids: next.map((p) => p.id) } });
    } catch (e) {
      setError(e.message);
      load();
    }
  }

  async function remove(project) {
    if (!window.confirm(`Delete "${project.title}" and all its images?`)) return;
    try {
      await api(`/admin/projects/${project.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Projects</h1>
        <Button as={Link} to="/admin/projects/new">Add project</Button>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {!projects && !error && <p className="mt-6">Loading…</p>}
      {projects?.length === 0 && <p className="mt-6 text-neutral-600">No projects yet.</p>}

      <ul className="mt-6 space-y-3">
        {projects?.map((p, i) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
            {p.cover_thumb || p.cover_image ? (
              <img src={p.cover_thumb || p.cover_image} alt="" className="h-16 w-24 rounded object-cover" />
            ) : (
              <div className="grid h-16 w-24 place-items-center rounded bg-neutral-200 text-xs text-neutral-500">No cover</div>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.title}</p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-neutral-600">
                <span className={`${badge} ${p.status === "ongoing" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"}`}>
                  {p.status === "ongoing" ? "Ongoing" : "Completed"}
                </span>
                {p.is_featured && <span className={`${badge} bg-brand-gold/30`}>On home page</span>}
                {!p.is_published && <span className={`${badge} bg-neutral-200`}>Hidden</span>}
                <span>{p.images_count} gallery photos</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
              <button type="button" className={btn} onClick={() => move(i, 1)} disabled={i === projects.length - 1} aria-label="Move down">↓</button>
              <Link to={`/admin/projects/${p.id}`} className={btn}>Edit</Link>
              <button type="button" className={`${btn} text-red-600`} onClick={() => remove(p)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
