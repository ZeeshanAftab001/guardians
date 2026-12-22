import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import ImageUpload from "./components/ImageUpload";

const input = "w-full rounded-lg bg-brand-gray px-3 py-2 text-black";
const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40";
const firstError = (e) => (e.errors ? Object.values(e.errors)[0][0] : e.message);

function TestimonialRow({ item, first, last, onMove, onChanged, onError }) {
  const [quote, setQuote] = useState(item.quote);
  const [name, setName] = useState(item.name);
  const [role, setRole] = useState(item.role ?? "");
  const dirty = quote !== item.quote || name !== item.name || role !== (item.role ?? "");

  async function save(body) {
    try {
      await api(`/admin/testimonials/${item.id}`, { method: "PUT", body });
      onChanged();
    } catch (e) {
      onError(firstError(e));
    }
  }

  async function remove() {
    if (!window.confirm(`Delete the testimonial from ${item.name}?`)) return;
    try {
      await api(`/admin/testimonials/${item.id}`, { method: "DELETE" });
      onChanged();
    } catch (e) {
      onError(e.message);
    }
  }

  return (
    <li className="grid gap-4 rounded-2xl bg-white p-4 shadow-sm md:grid-cols-[12rem_1fr]">
      <ImageUpload label="Photo (optional)" kind="team" value={item.photo} onChange={(path) => save({ photo: path || null })} />

      <div className="space-y-3">
        <textarea aria-label="Quote" className={input} rows={3} value={quote} onChange={(e) => setQuote(e.target.value)} maxLength={600} />
        <div className="grid gap-3 sm:grid-cols-2">
          <input aria-label="Name" className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={150} />
          <input aria-label="Role" placeholder="e.g. Beneficiary, Volunteer" className={input} value={role} onChange={(e) => setRole(e.target.value)} maxLength={150} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1 text-sm">
            <input type="checkbox" checked={item.is_published} onChange={(e) => save({ is_published: e.target.checked })} />
            Visible
          </label>
          <button type="button" className={`${btn} ml-auto`} onClick={() => onMove(-1)} disabled={first} aria-label="Move up">↑</button>
          <button type="button" className={btn} onClick={() => onMove(1)} disabled={last} aria-label="Move down">↓</button>
          <button type="button" className={btn} onClick={() => save({ quote, name, role: role || null })} disabled={!dirty}>Save</button>
          <button type="button" className={`${btn} text-red-600`} onClick={remove}>Delete</button>
        </div>
      </div>
    </li>
  );
}

function AddTestimonial({ onAdded, onError }) {
  const [quote, setQuote] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [photo, setPhoto] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/admin/testimonials", { method: "POST", body: { quote, name, role: role || null, photo: photo || null } });
      setQuote("");
      setName("");
      setRole("");
      setPhoto("");
      onAdded();
    } catch (err) {
      onError(firstError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Add a testimonial</h2>
      <textarea aria-label="New quote" placeholder="What did they say?" className={input} rows={3} value={quote} onChange={(e) => setQuote(e.target.value)} maxLength={600} required />
      <div className="grid gap-4 md:grid-cols-2">
        <input aria-label="New name" placeholder="Name" className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={150} required />
        <input aria-label="New role" placeholder="Role (optional)" className={input} value={role} onChange={(e) => setRole(e.target.value)} maxLength={150} />
      </div>
      <ImageUpload label="Photo (optional)" kind="team" value={photo} onChange={setPhoto} />
      <Button type="submit" disabled={busy}>{busy ? "Adding…" : "Add testimonial"}</Button>
    </form>
  );
}

export default function TestimonialsPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/admin/testimonials").then(setItems).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function move(index, direction) {
    const next = [...items];
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    try {
      await api("/admin/testimonials/reorder", { method: "POST", body: { ids: next.map((t) => t.id) } });
    } catch (e) {
      setError(e.message);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Testimonials</h1>
      <p className="text-sm text-neutral-600">
        Only publish words (and photos) of people who agreed to it. Use their real, unedited words, and a first name or initials if they prefer.
      </p>

      <AddTestimonial onAdded={() => { setError(""); load(); }} onError={setError} />

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!items && !error && <p>Loading…</p>}
      {items?.length === 0 && <p className="text-neutral-600">No testimonials yet.</p>}

      <ul className="space-y-3">
        {items?.map((t, i) => (
          <TestimonialRow
            key={t.id}
            item={t}
            first={i === 0}
            last={i === items.length - 1}
            onMove={(d) => move(i, d)}
            onChanged={() => { setError(""); load(); }}
            onError={setError}
          />
        ))}
      </ul>
    </div>
  );
}
