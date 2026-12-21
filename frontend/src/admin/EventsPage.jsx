import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import { formatDateRange, formatTime } from "../lib/format";

const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100";
const badge = "rounded-full px-2 py-0.5 text-xs font-semibold";

export default function EventsPage() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/admin/events").then(setEvents).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function remove(event) {
    if (!window.confirm(`Delete "${event.title}"?`)) return;
    try {
      await api(`/admin/events/${event.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  const today = new Date().toLocaleDateString("en-CA");

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Events</h1>
        <Button as={Link} to="/admin/events/new">Add event</Button>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {!events && !error && <p className="mt-6">Loading…</p>}
      {events?.length === 0 && <p className="mt-6 text-neutral-600">No events yet.</p>}

      <ul className="mt-6 space-y-3">
        {events?.map((ev) => {
          const past = (ev.end_date ?? ev.event_date) < today;
          return (
            <li key={ev.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
              {ev.cover_thumb || ev.cover_image ? (
                <img src={ev.cover_thumb || ev.cover_image} alt="" className="h-16 w-24 rounded object-cover" />
              ) : (
                <div className="grid h-16 w-24 place-items-center rounded bg-neutral-200 text-xs text-neutral-500">No cover</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{ev.title}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-neutral-600">
                  <span>{[formatDateRange(ev.event_date, ev.end_date), formatTime(ev.event_time)].filter(Boolean).join(" · ")}</span>
                  <span className={`${badge} ${past ? "bg-neutral-200" : "bg-green-100 text-green-800"}`}>{past ? "Past" : "Upcoming"}</span>
                  {!ev.is_published && <span className={`${badge} bg-neutral-200`}>Hidden</span>}
                </p>
              </div>
              <div className="flex gap-2">
                <Link to={`/admin/events/${ev.id}`} className={btn}>Edit</Link>
                <button type="button" className={`${btn} text-red-600`} onClick={() => remove(ev)}>Delete</button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
