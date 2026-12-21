import { useCallback, useEffect, useState } from "react";
import { api, upload } from "../lib/api";

const smallBtn = "rounded-lg border px-2.5 py-1 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40";

export default function GalleryPage() {
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState([]);

  const load = useCallback(() => {
    api("/admin/gallery").then(setItems).catch((e) => setProblems([e.message]));
  }, []);

  useEffect(load, [load]);

  async function onFiles(e) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;

    setBusy(true);
    setProblems([]);
    const failed = [];

    for (const file of files) {
      try {
        const up = await upload(file, "gallery");
        const item = await api("/admin/gallery", {
          method: "POST",
          body: { path: up.path, thumb_path: up.thumb_path },
        });
        setItems((list) => [...(list ?? []), item]);
      } catch (err) {
        failed.push(`${file.name}: ${err.errors?.image?.[0] || err.message}`);
      }
    }

    setProblems(failed);
    setBusy(false);
  }

  async function saveCaption(item, caption) {
    if (caption === (item.caption ?? "")) return;
    try {
      const updated = await api(`/admin/gallery/${item.id}`, { method: "PATCH", body: { caption } });
      setItems((list) => list.map((x) => (x.id === item.id ? updated : x)));
    } catch (err) {
      setProblems([err.message]);
    }
  }

  async function remove(item) {
    if (!window.confirm("Delete this photo?")) return;
    try {
      await api(`/admin/gallery/${item.id}`, { method: "DELETE" });
      setItems((list) => list.filter((x) => x.id !== item.id));
    } catch (err) {
      setProblems([err.message]);
    }
  }

  async function move(index, direction) {
    const next = [...items];
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    try {
      await api("/admin/gallery/reorder", { method: "POST", body: { ids: next.map((x) => x.id) } });
    } catch (err) {
      setProblems([err.message]);
      load();
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Gallery</h1>
      <p className="mt-1 text-sm text-neutral-600">Photos for the Gallery page, in this order. You can pick several files at once.</p>

      <div className="mt-6 space-y-2 rounded-2xl bg-white p-4 shadow-sm">
        <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={onFiles} disabled={busy} className="block text-sm" />
        {busy && <p className="text-sm">Uploading… keep this page open.</p>}
        {problems.length > 0 && (
          <ul role="alert" className="list-disc pl-5 text-sm text-red-600">
            {problems.map((p) => <li key={p}>{p}</li>)}
          </ul>
        )}
      </div>

      {!items && problems.length === 0 && <p className="mt-6">Loading…</p>}
      {items?.length === 0 && <p className="mt-6 text-neutral-600">No photos yet.</p>}

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items?.map((item, i) => (
          <li key={item.id} className="space-y-2 rounded-2xl bg-white p-3 shadow-sm">
            <img src={item.thumb_path || item.path} alt={item.caption || ""} className="aspect-[4/3] w-full rounded object-cover" />
            <input
              aria-label="Caption"
              placeholder="Caption (optional)"
              defaultValue={item.caption ?? ""}
              onBlur={(e) => saveCaption(item, e.target.value.trim())}
              maxLength={255}
              className="w-full rounded-lg bg-brand-gray px-3 py-2 text-sm text-black"
            />
            <div className="flex gap-2">
              <button type="button" className={smallBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier">←</button>
              <button type="button" className={smallBtn} onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move later">→</button>
              <button type="button" className={`${smallBtn} ml-auto text-red-600`} onClick={() => remove(item)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
