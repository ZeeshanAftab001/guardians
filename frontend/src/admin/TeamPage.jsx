import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import ImageUpload from "./components/ImageUpload";

const input = "w-full rounded-lg bg-brand-gray px-3 py-2 text-black";
const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40";
const firstError = (e) => (e.errors ? Object.values(e.errors)[0][0] : e.message);

function MemberRow({ member, first, last, onMove, onChanged, onError }) {
  const [name, setName] = useState(member.name);
  const [role, setRole] = useState(member.role ?? "");
  const dirty = name !== member.name || role !== (member.role ?? "");

  async function save(body) {
    try {
      await api(`/admin/team/${member.id}`, { method: "PUT", body });
      onChanged();
    } catch (e) {
      onError(firstError(e));
    }
  }

  async function remove() {
    if (!window.confirm(`Remove ${member.name} from the team?`)) return;
    try {
      await api(`/admin/team/${member.id}`, { method: "DELETE" });
      onChanged();
    } catch (e) {
      onError(e.message);
    }
  }

  return (
    <li className="grid gap-4 rounded-2xl bg-white p-4 shadow-sm md:grid-cols-[14rem_1fr_auto]">
      <ImageUpload
        label="Photo"
        kind="team"
        value={member.photo}
        onChange={(path) => save({ photo: path || null })}
      />
      <div className="space-y-3">
        <input aria-label="Name" className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={150} />
        <input aria-label="Role" placeholder="Role, e.g. Founder" className={input} value={role} onChange={(e) => setRole(e.target.value)} maxLength={150} />
      </div>
      <div className="flex flex-wrap items-start gap-2">
        <button type="button" className={btn} onClick={() => onMove(-1)} disabled={first} aria-label="Move up">↑</button>
        <button type="button" className={btn} onClick={() => onMove(1)} disabled={last} aria-label="Move down">↓</button>
        <button type="button" className={btn} onClick={() => save({ name, role: role || null })} disabled={!dirty}>Save</button>
        <button type="button" className={`${btn} text-red-600`} onClick={remove}>Delete</button>
      </div>
    </li>
  );
}

function AddMember({ onAdded, onError }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [photo, setPhoto] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/admin/team", { method: "POST", body: { name, role: role || null, photo: photo || null } });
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
      <h2 className="font-semibold">Add a team member</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <input aria-label="New member name" placeholder="Name" className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={150} required />
        <input aria-label="New member role" placeholder="Role (optional)" className={input} value={role} onChange={(e) => setRole(e.target.value)} maxLength={150} />
      </div>
      <ImageUpload label="Photo (optional, square works best)" kind="team" value={photo} onChange={setPhoto} />
      <Button type="submit" disabled={busy}>{busy ? "Adding…" : "Add member"}</Button>
    </form>
  );
}

export default function TeamPage() {
  const [members, setMembers] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/admin/team").then(setMembers).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function move(index, direction) {
    const next = [...members];
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    setMembers(next);
    try {
      await api("/admin/team/reorder", { method: "POST", body: { ids: next.map((m) => m.id) } });
    } catch (e) {
      setError(e.message);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Team</h1>

      <AddMember onAdded={() => { setError(""); load(); }} onError={setError} />

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!members && !error && <p>Loading…</p>}
      {members?.length === 0 && <p className="text-neutral-600">No team members yet.</p>}

      <ul className="space-y-3">
        {members?.map((m, i) => (
          <MemberRow
            key={m.id}
            member={m}
            first={i === 0}
            last={i === members.length - 1}
            onMove={(d) => move(i, d)}
            onChanged={() => { setError(""); load(); }}
            onError={setError}
          />
        ))}
      </ul>
    </div>
  );
}
