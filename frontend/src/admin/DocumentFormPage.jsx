import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import FileUpload from "./components/FileUpload";

const blank = () => ({
  title: "", description: "", type: "report",
  year: String(new Date().getFullYear()), file_path: "", is_published: true,
});
const toForm = (doc) =>
  Object.fromEntries(Object.entries(blank()).map(([k, v]) => [k, doc?.[k] == null ? v : String(doc[k]) === "" ? v : doc[k]]));

export default function DocumentFormPage() {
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
    api(`/admin/documents/${id}`)
      .then((doc) => setForm({ ...toForm(doc), year: doc.year == null ? "" : String(doc.year) }))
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
      const body = { ...form, year: form.year === "" ? null : Number(form.year) };
      await api(isNew ? "/admin/documents" : `/admin/documents/${id}`, { method: isNew ? "POST" : "PUT", body });
      navigate("/admin/documents");
    } catch (err) {
      setErrors(Object.fromEntries(Object.entries(err.errors ?? {}).map(([k, v]) => [k, v[0]])));
      setMessage(err.errors ? "Please fix the highlighted fields." : err.message);
      setBusy(false);
    }
  }

  if (loading) return <p>Loading…</p>;

  return (
    <div className="space-y-6">
      <Link to="/admin/documents" className="text-sm underline">← All documents</Link>

      <form onSubmit={onSubmit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold">{isNew ? "Add document" : "Edit document"}</h1>

        <div>
          <Field label="Title" value={form.title} onChange={setText("title")} required maxLength={200} placeholder="e.g. Annual Report 2025" />
          {fieldError("title")}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Field label="Type" as="select" value={form.type} onChange={setText("type")}>
              <option value="report">Report</option>
              <option value="certificate">Registration certificate</option>
              <option value="other">Other document</option>
            </Field>
            {fieldError("type")}
          </div>
          <div>
            <Field label="Year (optional)" type="number" min="1990" max={new Date().getFullYear() + 1} value={form.year} onChange={setText("year")} />
            {fieldError("year")}
          </div>
        </div>

        <div>
          <Field label="Short description (optional)" as="textarea" rows={2} value={form.description} onChange={setText("description")} maxLength={500} />
          {fieldError("description")}
        </div>

        <FileUpload
          label="PDF file"
          value={form.file_path}
          onChange={(path) => setForm((f) => ({ ...f, file_path: path }))}
          error={errors.file_path}
        />

        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={form.is_published} onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))} />
          Published
        </label>

        {message && <p role="alert" className="text-sm font-medium text-red-600">{message}</p>}

        <Button type="submit" disabled={busy || !form.file_path}>{busy ? "Saving…" : "Save document"}</Button>
        {!form.file_path && <p className="text-sm text-neutral-600">Upload the PDF first, then save.</p>}
      </form>
    </div>
  );
}
