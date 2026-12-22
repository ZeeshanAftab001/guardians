import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import { formatBytes } from "../lib/format";

const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100";
const badge = "rounded-full px-2 py-0.5 text-xs font-semibold";
const TYPE = { certificate: "Certificate", report: "Report", other: "Other" };

export default function DocumentsPage() {
  const [docs, setDocs] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api("/admin/documents").then(setDocs).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function remove(doc) {
    if (!window.confirm(`Delete "${doc.title}" and its PDF?`)) return;
    try {
      await api(`/admin/documents/${doc.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Reports & documents</h1>
        <Button as={Link} to="/admin/documents/new">Add document</Button>
      </div>
      <p className="mt-1 text-sm text-neutral-600">
        Shown on the public Transparency page. Don't upload files that contain private data such as ID card numbers or full bank account numbers.
      </p>

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {!docs && !error && <p className="mt-6">Loading…</p>}
      {docs?.length === 0 && <p className="mt-6 text-neutral-600">No documents yet.</p>}

      <ul className="mt-6 space-y-3">
        {docs?.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{d.title}</p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-neutral-600">
                <span className={`${badge} bg-brand-gold/30`}>{TYPE[d.type]}</span>
                {d.year && <span>{d.year}</span>}
                <span>{formatBytes(d.file_size)}</span>
                {!d.is_published && <span className={`${badge} bg-neutral-200`}>Hidden</span>}
              </p>
            </div>
            <div className="flex gap-2">
              <a href={d.file_path} target="_blank" rel="noopener noreferrer" className={btn}>Open PDF</a>
              <Link to={`/admin/documents/${d.id}`} className={btn}>Edit</Link>
              <button type="button" className={`${btn} text-red-600`} onClick={() => remove(d)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
