import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { api, upload } from "../lib/api";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import ImageUpload from "./components/ImageUpload";

const BLANK = {
  title: "", slug: "", summary: "", description: "", location: "",
  status: "completed", project_date: "", cover_image: "", cover_thumb: "",
  is_featured: false, is_published: true,
};
const toForm = (p) => Object.fromEntries(Object.keys(BLANK).map((k) => [k, p?.[k] ?? BLANK[k]]));

const smallBtn = "rounded-lg border px-2.5 py-1 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40";

function ProjectGallery({ projectId, initial }) {
  const [images, setImages] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState([]);

  async function onFiles(e) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;

    setBusy(true);
    setProblems([]);
    const failed = [];

    for (const file of files) {
      try {
        const up = await upload(file, "project");
        const image = await api(`/admin/projects/${projectId}/images`, {
          method: "POST",
          body: { path: up.path, thumb_path: up.thumb_path },
        });
        setImages((list) => [...list, image]);
      } catch (err) {
        failed.push(`${file.name}: ${err.errors?.image?.[0] || err.message}`);
      }
    }

    setProblems(failed);
    setBusy(false);
  }

  async function saveCaption(image, caption) {
    if (caption === (image.caption ?? "")) return;
    try {
      const updated = await api(`/admin/project-images/${image.id}`, { method: "PATCH", body: { caption } });
      setImages((list) => list.map((x) => (x.id === image.id ? updated : x)));
    } catch (err) {
      setProblems([err.message]);
    }
  }

  async function remove(image) {
    if (!window.confirm("Delete this photo?")) return;
    try {
      await api(`/admin/project-images/${image.id}`, { method: "DELETE" });
      setImages((list) => list.filter((x) => x.id !== image.id));
    } catch (err) {
      setProblems([err.message]);
    }
  }

  async function move(index, direction) {
    const next = [...images];
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    setImages(next);
    try {
      await api(`/admin/projects/${projectId}/images/reorder`, { method: "POST", body: { ids: next.map((x) => x.id) } });
    } catch (err) {
      setProblems([err.message]);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Gallery photos</h2>
      <p className="text-sm text-neutral-600">Photos shown on the project page, in this order. You can pick several files at once.</p>

      <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={onFiles} disabled={busy} className="block text-sm" />
      {busy && <p className="text-sm">Uploading… keep this page open.</p>}
      {problems.length > 0 && (
        <ul role="alert" className="list-disc pl-5 text-sm text-red-600">
          {problems.map((p) => <li key={p}>{p}</li>)}
        </ul>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image, i) => (
          <li key={image.id} className="space-y-2 rounded-xl border p-3">
            <img src={image.thumb_path || image.path} alt={image.caption || ""} className="aspect-[4/3] w-full rounded object-cover" />
            <input
              aria-label="Caption"
              placeholder="Caption (optional)"
              defaultValue={image.caption ?? ""}
              onBlur={(e) => saveCaption(image, e.target.value.trim())}
              maxLength={255}
              className="w-full rounded-lg bg-brand-gray px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <button type="button" className={smallBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier">←</button>
              <button type="button" className={smallBtn} onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="Move later">→</button>
              <button type="button" className={`${smallBtn} ml-auto text-red-600`} onClick={() => remove(image)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ProjectFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const location = useLocation();

  const [project, setProject] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [loading, setLoading] = useState(!isNew);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(
    location.state?.created
      ? { kind: "ok", text: "Project created. You can now add gallery photos below." }
      : { kind: "", text: "" }
  );

  useEffect(() => {
    if (isNew) return;
    api(`/admin/projects/${id}`)
      .then((p) => {
        setProject(p);
        setForm(toForm(p));
      })
      .catch((e) => setStatus({ kind: "error", text: e.message }))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const setText = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setFlag = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.checked }));
  const fieldError = (k) => errors[k] && <p className="mt-1 text-sm text-red-600">{errors[k]}</p>;

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setStatus({ kind: "", text: "" });
    try {
      const saved = await api(isNew ? "/admin/projects" : `/admin/projects/${id}`, {
        method: isNew ? "POST" : "PUT",
        body: form,
      });
      if (isNew) {
        navigate(`/admin/projects/${saved.id}`, { replace: true, state: { created: true } });
      } else {
        setProject(saved);
        setForm(toForm(saved));
        setStatus({ kind: "ok", text: "Saved." });
      }
    } catch (err) {
      setErrors(Object.fromEntries(Object.entries(err.errors ?? {}).map(([k, v]) => [k, v[0]])));
      setStatus({ kind: "error", text: err.errors ? "Please fix the highlighted fields." : err.message });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p>Loading…</p>;
  if (!isNew && !project) {
    return <p role="alert" className="text-red-600">{status.text || "Project not found."}</p>;
  }

  return (
    <div className="space-y-6">
      <Link to="/admin/projects" className="text-sm underline">← All projects</Link>

      <form onSubmit={onSubmit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold">{isNew ? "Add project" : "Edit project"}</h1>

        <div>
          <Field label="Title" value={form.title} onChange={setText("title")} required maxLength={200} />
          {fieldError("title")}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Field label="Status" as="select" value={form.status} onChange={setText("status")}>
              <option value="completed">Completed</option>
              <option value="ongoing">Ongoing</option>
            </Field>
            {fieldError("status")}
          </div>
          <div>
            <Field label="Location" value={form.location} onChange={setText("location")} maxLength={150} />
            {fieldError("location")}
          </div>
          <div>
            <Field label="Date" type="date" value={form.project_date} onChange={setText("project_date")} />
            {fieldError("project_date")}
          </div>
        </div>

        <div>
          <Field label="Short summary (shown on cards, up to 300 characters)" as="textarea" rows={2} value={form.summary} onChange={setText("summary")} maxLength={300} />
          {fieldError("summary")}
        </div>

        <div>
          <Field label="Full description (leave a blank line between paragraphs)" as="textarea" rows={10} value={form.description} onChange={setText("description")} />
          {fieldError("description")}
        </div>

        <ImageUpload
          label="Cover image"
          kind="project"
          value={form.cover_image}
          onChange={(path, result) =>
            setForm((f) => ({ ...f, cover_image: path, cover_thumb: result?.thumb_path ?? "" }))
          }
          error={errors.cover_image}
        />

        <div>
          <Field label="Web address (optional)" value={form.slug} onChange={setText("slug")} placeholder="made from the title if empty" />
          <p className="mt-1 text-xs text-neutral-600">Lowercase letters, numbers and hyphens. Changing it later breaks old links.</p>
          {fieldError("slug")}
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={form.is_published} onChange={setFlag("is_published")} />
            Published
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={form.is_featured} onChange={setFlag("is_featured")} />
            Show in the home page slider
          </label>
        </div>

        {status.text && (
          <p role={status.kind === "error" ? "alert" : "status"} className={`text-sm font-medium ${status.kind === "error" ? "text-red-600" : "text-green-700"}`}>
            {status.text}
          </p>
        )}

        <Button type="submit" disabled={busy}>{busy ? "Saving…" : isNew ? "Create project" : "Save changes"}</Button>
      </form>

      {isNew ? (
        <p className="text-sm text-neutral-600">Save the project first, then you can add gallery photos.</p>
      ) : (
        <ProjectGallery key={project.id} projectId={project.id} initial={project.images ?? []} />
      )}
    </div>
  );
}
