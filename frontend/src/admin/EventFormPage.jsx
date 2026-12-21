import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import ImageUpload from "./components/ImageUpload";

const today = () => new Date().toLocaleDateString("en-CA");

const blank = () => ({
  title: "", slug: "", description: "", location: "",
  event_date: today(), end_date: "", event_time: "",
  cover_image: "", cover_thumb: "", is_published: true,
});
const toForm = (ev) => Object.fromEntries(Object.entries(blank()).map(([k, v]) => [k, ev?.[k] ?? v]));

export default function EventFormPage() {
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
    api(`/admin/events/${id}`)
      .then((ev) => setForm(toForm(ev)))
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
      await api(isNew ? "/admin/events" : `/admin/events/${id}`, { method: isNew ? "POST" : "PUT", body: form });
      navigate("/admin/events");
    } catch (err) {
      setErrors(Object.fromEntries(Object.entries(err.errors ?? {}).map(([k, v]) => [k, v[0]])));
      setMessage(err.errors ? "Please fix the highlighted fields." : err.message);
      setBusy(false);
    }
  }

  if (loading) return <p>Loading…</p>;

  return (
    <div className="space-y-6">
      <Link to="/admin/events" className="text-sm underline">← All events</Link>

      <form onSubmit={onSubmit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold">{isNew ? "Add event" : "Edit event"}</h1>

        <div>
          <Field label="Title" value={form.title} onChange={setText("title")} required maxLength={200} />
          {fieldError("title")}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Field label="Date" type="date" value={form.event_date} onChange={setText("event_date")} required />
            {fieldError("event_date")}
          </div>
          <div>
            <Field label="End date (if it spans days)" type="date" value={form.end_date} onChange={setText("end_date")} min={form.event_date} />
            {fieldError("end_date")}
          </div>
          <div>
            <Field label="Start time (optional)" type="time" value={form.event_time} onChange={setText("event_time")} />
            {fieldError("event_time")}
          </div>
        </div>

        <div>
          <Field label="Location" value={form.location} onChange={setText("location")} maxLength={150} />
          {fieldError("location")}
        </div>

        <div>
          <Field label="Details (leave a blank line between paragraphs)" as="textarea" rows={10} value={form.description} onChange={setText("description")} />
          {fieldError("description")}
        </div>

        <ImageUpload
          label="Cover image"
          kind="event"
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
          Published
        </label>

        {message && <p role="alert" className="text-sm font-medium text-red-600">{message}</p>}

        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save event"}</Button>
      </form>
    </div>
  );
}
