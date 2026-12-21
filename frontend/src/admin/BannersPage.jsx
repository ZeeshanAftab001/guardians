import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import ImageUpload from "./components/ImageUpload";

const BLANK = {
  image: "", image_mobile: "", headline: "", subtext: "",
  cta_label: "", cta_link: "", alt: "", is_active: true,
};
const FIELDS = Object.keys(BLANK);

const toForm = (banner) => Object.fromEntries(FIELDS.map((k) => [k, banner?.[k] ?? BLANK[k]]));

function BannerForm({ banner, onSaved, onCancel }) {
  const isNew = !banner;
  const [form, setForm] = useState(() => toForm(banner));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const setText = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setValue = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const fieldError = (k) => errors[k] && <p className="mt-1 text-sm text-red-600">{errors[k]}</p>;

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      await api(isNew ? "/admin/banners" : `/admin/banners/${banner.id}`, {
        method: isNew ? "POST" : "PUT",
        body: form,
      });
      onSaved();
    } catch (err) {
      setErrors(Object.fromEntries(Object.entries(err.errors ?? {}).map(([k, v]) => [k, v[0]])));
      setMessage(err.errors ? "Please fix the highlighted fields." : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm">
      <h1 className="text-2xl font-bold">{isNew ? "Add banner" : "Edit banner"}</h1>

      <ImageUpload label="Desktop image (wide, about 1920×640)" kind="banner" value={form.image} onChange={setValue("image")} error={errors.image} />
      <ImageUpload label="Mobile image (optional, about 900×1000)" kind="banner_mobile" value={form.image_mobile} onChange={setValue("image_mobile")} error={errors.image_mobile} />

      <div>
        <Field label="Image description (alt text)" value={form.alt} onChange={setText("alt")} />
        {fieldError("alt")}
      </div>
      <div>
        <Field label="Headline (leave empty if the image already contains text)" value={form.headline} onChange={setText("headline")} />
        {fieldError("headline")}
      </div>
      <div>
        <Field label="Supporting text" value={form.subtext} onChange={setText("subtext")} />
        {fieldError("subtext")}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Field label="Button label" value={form.cta_label} onChange={setText("cta_label")} />
          {fieldError("cta_label")}
        </div>
        <div>
          <Field label="Button link (e.g. /projects or https://…)" value={form.cta_link} onChange={setText("cta_link")} />
          {fieldError("cta_link")}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
        />
        Show on the website
      </label>

      {message && <p role="alert" className="text-sm text-red-600">{message}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save banner"}</Button>
        <button type="button" onClick={onCancel} className="rounded-xl border px-5 py-3 font-semibold hover:bg-neutral-100">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function BannersPage() {
  const [banners, setBanners] = useState(null);
  const [editing, setEditing] = useState(null); // null | "new" | banner object
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/admin/banners").then(setBanners).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function move(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= banners.length) return;
    const next = [...banners];
    [next[index], next[target]] = [next[target], next[index]];
    setBanners(next);
    try {
      await api("/admin/banners/reorder", { method: "POST", body: { ids: next.map((b) => b.id) } });
    } catch (e) {
      setError(e.message);
      load();
    }
  }

  async function remove(banner) {
    if (!window.confirm("Delete this banner and its images?")) return;
    try {
      await api(`/admin/banners/${banner.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  if (editing) {
    return (
      <BannerForm
        banner={editing === "new" ? null : editing}
        onSaved={() => { setEditing(null); load(); }}
        onCancel={() => setEditing(null)}
      />
    );
  }

  const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40";

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Banners</h1>
        <Button onClick={() => setEditing("new")}>Add banner</Button>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {!banners && !error && <p className="mt-6">Loading…</p>}
      {banners?.length === 0 && <p className="mt-6 text-neutral-600">No banners yet. The home page hero stays empty until you add one.</p>}

      <ul className="mt-6 space-y-3">
        {banners?.map((b, i) => (
          <li key={b.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
            <img src={b.image} alt={b.alt || ""} className="h-16 w-32 rounded object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{b.headline || "No headline"}</p>
              <p className="text-sm text-neutral-600">{b.is_active ? "Visible" : "Hidden"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
              <button type="button" className={btn} onClick={() => move(i, 1)} disabled={i === banners.length - 1} aria-label="Move down">↓</button>
              <button type="button" className={btn} onClick={() => setEditing(b)}>Edit</button>
              <button type="button" className={`${btn} text-red-600`} onClick={() => remove(b)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
