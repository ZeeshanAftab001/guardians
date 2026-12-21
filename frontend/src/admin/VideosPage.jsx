import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import Button from "../components/ui/Button";

const input = "w-full rounded-lg bg-brand-gray px-3 py-2 text-black";
const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40";

const linkFor = (id) => `https://youtu.be/${id}`;
const firstError = (e) => (e.errors ? Object.values(e.errors)[0][0] : e.message);

function VideoRow({ video, first, last, onMove, onChanged, onError }) {
  const [title, setTitle] = useState(video.title);
  const [link, setLink] = useState(linkFor(video.youtube_id));
  const dirty = title !== video.title || link !== linkFor(video.youtube_id);

  async function save(body) {
    try {
      await api(`/admin/videos/${video.id}`, { method: "PUT", body });
      onChanged();
    } catch (e) {
      onError(firstError(e));
    }
  }

  async function remove() {
    if (!window.confirm(`Delete "${video.title}"?`)) return;
    try {
      await api(`/admin/videos/${video.id}`, { method: "DELETE" });
      onChanged();
    } catch (e) {
      onError(e.message);
    }
  }

  return (
    <li className="grid items-center gap-3 rounded-2xl bg-white p-4 shadow-sm lg:grid-cols-[8rem_1fr_1fr_auto]">
      <img
        src={`https://i.ytimg.com/vi/${video.youtube_id}/mqdefault.jpg`}
        alt=""
        className="aspect-video w-32 rounded object-cover"
      />
      <input aria-label="Title" className={input} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
      <input aria-label="YouTube link" className={input} value={link} onChange={(e) => setLink(e.target.value)} />
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={video.is_published}
            onChange={(e) => save({ is_published: e.target.checked })}
          />
          Visible
        </label>
        <button type="button" className={btn} onClick={() => onMove(-1)} disabled={first} aria-label="Move up">↑</button>
        <button type="button" className={btn} onClick={() => onMove(1)} disabled={last} aria-label="Move down">↓</button>
        <button type="button" className={btn} onClick={() => save({ title, video: link })} disabled={!dirty}>Save</button>
        <button type="button" className={`${btn} text-red-600`} onClick={remove}>Delete</button>
      </div>
    </li>
  );
}

export default function VideosPage() {
  const [videos, setVideos] = useState(null);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [adding, setAdding] = useState(false);

  const load = useCallback(() => {
    api("/admin/videos").then(setVideos).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function add(e) {
    e.preventDefault();
    setAdding(true);
    setError("");
    try {
      await api("/admin/videos", { method: "POST", body: { title, video: link } });
      setTitle("");
      setLink("");
      load();
    } catch (err) {
      setError(firstError(err));
    } finally {
      setAdding(false);
    }
  }

  async function move(index, direction) {
    const next = [...videos];
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    setVideos(next);
    try {
      await api("/admin/videos/reorder", { method: "POST", body: { ids: next.map((v) => v.id) } });
    } catch (e) {
      setError(e.message);
      load();
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Videos</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Upload videos to YouTube (Shorts work too), then paste the link here. Hidden videos are not shown on the website.
      </p>

      <form onSubmit={add} className="mt-6 grid items-end gap-3 rounded-2xl bg-white p-4 shadow-sm lg:grid-cols-[1fr_1fr_auto]">
        <input aria-label="New video title" placeholder="Title" className={input} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required />
        <input aria-label="New video YouTube link" placeholder="https://youtube.com/watch?v=…" className={input} value={link} onChange={(e) => setLink(e.target.value)} required />
        <Button type="submit" disabled={adding}>{adding ? "Adding…" : "Add video"}</Button>
      </form>

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {!videos && !error && <p className="mt-6">Loading…</p>}
      {videos?.length === 0 && <p className="mt-6 text-neutral-600">No videos yet.</p>}

      <ul className="mt-6 space-y-3">
        {videos?.map((v, i) => (
          <VideoRow
            key={v.id}
            video={v}
            first={i === 0}
            last={i === videos.length - 1}
            onMove={(d) => move(i, d)}
            onChanged={() => { setError(""); load(); }}
            onError={setError}
          />
        ))}
      </ul>
    </>
  );
}
