import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import ImageUpload from "./components/ImageUpload";

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in the admin's own time zone

const blank = () => ({
  title: "", slug: "", excerpt: "", body: "", published_on: today(),
  cover_image: "", cover_thumb: "", is_published: true,
});
const toForm = (post) => Object.fromEntries(Object.entries(blank()).map(([k, v]) => [k, post?.[k] ?? v]));

export default function PostFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();

  const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(!isNew);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (isNew) return;
    api(`/admin/posts/${id}`)
      .then((p) => setForm(toForm(p)))
      .catch((e) => setMessage(e.message))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const setText = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const fieldError = (k) => errors[k] && <p className="mt-1 text-sm text-red-600">{errors[k]}</p>;

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      await api(isNew ? "/admin/posts" : `/admin/posts/${id}`, { method: isNew ? "POST" : "PUT", body: form });
      navigate("/admin/posts");
    } catch (err) {
      setErrors(Object.fromEntries(Object.entries(err.errors ?? {}).map(([k, v]) => [k, v[0]])));
      setMessage(err.errors ? "Please fix the highlighted fields." : err.message);
      setBusy(false);
    }
  }

  if (loading) return <p>Loading…</p>;

  return (
    <div className="space-y-6">
      <Link to="/admin/posts" className="text-sm underline">← All posts</Link>

      <form onSubmit={onSubmit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold">{isNew ? "Write a post" : "Edit post"}</h1>

        <div>
          <Field label="Title" value={form.title} onChange={setText("title")} required maxLength={200} />
          {fieldError("title")}
        </div>

        <div>
          <Field label="Date" type="date" value={form.published_on} onChange={setText("published_on")} required />
          {fieldError("published_on")}
        </div>

        <div>
          <Field label="Short summary (shown on cards, up to 300 characters)" as="textarea" rows={2} value={form.excerpt} onChange={setText("excerpt")} maxLength={300} />
          {fieldError("excerpt")}
        </div>

        <div>
          <Field label="Full text (leave a blank line between paragraphs)" as="textarea" rows={12} value={form.body} onChange={setText("body")} />
          {fieldError("body")}
        </div>

        <ImageUpload
          label="Cover image"
          kind="post"
          value={form.cover_image}
          onChange={(path, result) => setForm((f) => ({ ...f, cover_image: path, cover_thumb: result?.thumb_path ?? "" }))}
          error={errors.cover_image}
        />

        <div>
          <Field label="Web address (optional)" value={form.slug} onChange={setText("slug")} placeholder="made from the title if empty" />
          <p className="mt-1 text-xs text-neutral-600">Lowercase letters, numbers and hyphens. Changing it later breaks old links.</p>
          {fieldError("slug")}
        </div>

        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={form.is_published} onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))} />
          Published (untick to keep it as a draft)
        </label>

        {message && <p role="alert" className="text-sm font-medium text-red-600">{message}</p>}

        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save post"}</Button>
      </form>
    </div>
  );
}
