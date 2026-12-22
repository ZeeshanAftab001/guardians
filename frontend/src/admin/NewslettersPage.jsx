import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import Button from "../components/ui/Button";

export const STATUS = {
  draft: ["Draft", "bg-neutral-200"],
  sending: ["Sending", "bg-blue-100 text-blue-800"],
  paused: ["Paused", "bg-yellow-100 text-yellow-800"],
  sent: ["Sent", "bg-green-100 text-green-800"],
};

const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100";
const fmt = (iso) => (iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "");

export default function NewslettersPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/admin/newsletters").then(setItems).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function remove(n) {
    if (!window.confirm(`Delete "${n.subject}"?`)) return;
    try {
      await api(`/admin/newsletters/${n.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Newsletter</h1>
        <Button as={Link} to="/admin/newsletters/new">Write a newsletter</Button>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {!items && !error && <p className="mt-6">Loading…</p>}
      {items?.length === 0 && <p className="mt-6 text-neutral-600">No newsletters yet.</p>}

      <ul className="mt-6 space-y-3">
        {items?.map((n) => {
          const [label, tone] = STATUS[n.status] ?? [n.status, "bg-neutral-200"];
          const done = n.stats.sent + n.stats.failed + n.stats.skipped;
          return (
            <li key={n.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{n.subject}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-neutral-600">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone}`}>{label}</span>
                  {n.stats.total > 0 && <span>{n.stats.sent} sent of {n.stats.total}{done < n.stats.total && n.status === "sending" ? " so far" : ""}</span>}
                  {n.stats.failed > 0 && <span className="text-red-600">{n.stats.failed} failed</span>}
                  <span>{fmt(n.started_at || n.created_at)}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <Link to={`/admin/newsletters/${n.id}`} className={btn}>{n.status === "draft" ? "Edit" : "Open"}</Link>
                <button type="button" className={`${btn} text-red-600`} onClick={() => remove(n)} disabled={n.status === "sending"}>Delete</button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
