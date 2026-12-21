import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import Button from "../components/ui/Button";

const input = "w-full rounded-lg bg-brand-gray px-3 py-2 text-black";
const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40";

function StatRow({ stat, first, last, onMove, onChanged, onError }) {
  const [label, setLabel] = useState(stat.label);
  const [value, setValue] = useState(stat.value);
  const dirty = label !== stat.label || value !== stat.value;

  async function save() {
    try {
      await api(`/admin/stats/${stat.id}`, { method: "PUT", body: { label, value } });
      onChanged();
    } catch (e) {
      onError(e.errors ? Object.values(e.errors)[0][0] : e.message);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete "${stat.label}"?`)) return;
    try {
      await api(`/admin/stats/${stat.id}`, { method: "DELETE" });
      onChanged();
    } catch (e) {
      onError(e.message);
    }
  }

  return (
    <li className="grid items-center gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-[8rem_1fr_auto]">
      <input aria-label="Number" className={input} value={value} onChange={(e) => setValue(e.target.value)} maxLength={30} />
      <input aria-label="Label" className={input} value={label} onChange={(e) => setLabel(e.target.value)} maxLength={100} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => onMove(-1)} disabled={first} aria-label="Move up">↑</button>
        <button type="button" className={btn} onClick={() => onMove(1)} disabled={last} aria-label="Move down">↓</button>
        <button type="button" className={btn} onClick={save} disabled={!dirty}>Save</button>
        <button type="button" className={`${btn} text-red-600`} onClick={remove}>Delete</button>
      </div>
    </li>
  );
}

export default function StatsPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newValue, setNewValue] = useState("");

  const load = useCallback(() => {
    api("/admin/stats").then(setStats).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function add(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/admin/stats", { method: "POST", body: { label: newLabel, value: newValue } });
      setNewLabel("");
      setNewValue("");
      load();
    } catch (err) {
      setError(err.errors ? Object.values(err.errors)[0][0] : err.message);
    }
  }

  async function move(index, direction) {
    const target = index + direction;
    const next = [...stats];
    [next[index], next[target]] = [next[target], next[index]];
    setStats(next);
    try {
      await api("/admin/stats/reorder", { method: "POST", body: { ids: next.map((s) => s.id) } });
    } catch (e) {
      setError(e.message);
      load();
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Impact stats</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Use real figures only. "120+" or "25 areas" both work.
      </p>

      <form onSubmit={add} className="mt-6 grid items-end gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-[8rem_1fr_auto]">
        <input aria-label="New number" placeholder="Number" className={input} value={newValue} onChange={(e) => setNewValue(e.target.value)} maxLength={30} required />
        <input aria-label="New label" placeholder="Label, e.g. Areas cleaned" className={input} value={newLabel} onChange={(e) => setNewLabel(e.target.value)} maxLength={100} required />
        <Button type="submit">Add</Button>
      </form>

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {!stats && !error && <p className="mt-6">Loading…</p>}

      <ul className="mt-6 space-y-3">
        {stats?.map((s, i) => (
          <StatRow
            key={s.id}
            stat={s}
            first={i === 0}
            last={i === stats.length - 1}
            onMove={(d) => move(i, d)}
            onChanged={() => { setError(""); load(); }}
            onError={setError}
          />
        ))}
      </ul>
    </>
  );
}
