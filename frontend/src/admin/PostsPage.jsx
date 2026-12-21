import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import { formatDate } from "../lib/format";

const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100";

export default function PostsPage() {
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/admin/posts").then(setPosts).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function remove(post) {
    if (!window.confirm(`Delete "${post.title}"?`)) return;
    try {
      await api(`/admin/posts/${post.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">News</h1>
        <Button as={Link} to="/admin/posts/new">Write a post</Button>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {!posts && !error && <p className="mt-6">Loading…</p>}
      {posts?.length === 0 && <p className="mt-6 text-neutral-600">No posts yet.</p>}

      <ul className="mt-6 space-y-3">
        {posts?.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
            {p.cover_thumb || p.cover_image ? (
              <img src={p.cover_thumb || p.cover_image} alt="" className="h-16 w-24 rounded object-cover" />
            ) : (
              <div className="grid h-16 w-24 place-items-center rounded bg-neutral-200 text-xs text-neutral-500">No cover</div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.title}</p>
              <p className="text-sm text-neutral-600">
                {formatDate(p.published_on)}
                {!p.is_published && <span className="ml-2 rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-semibold">Hidden</span>}
              </p>
            </div>
            <div className="flex gap-2">
              <Link to={`/admin/posts/${p.id}`} className={btn}>Edit</Link>
              <button type="button" className={`${btn} text-red-600`} onClick={() => remove(p)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
