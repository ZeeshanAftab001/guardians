import { useId, useState } from "react";
import { api } from "../../lib/api";
import { formatBytes } from "../../lib/format";

export default function FileUpload({ label, value, onChange, error }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [size, setSize] = useState(0);

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBusy(true);
    setMessage("");
    try {
      const form = new FormData();
      form.append("file", file);
      const result = await api("/admin/files", { method: "POST", form });
      setSize(result.size);
      onChange(result.path);
    } catch (err) {
      setMessage(err.errors?.file?.[0] || err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>

      {value && (
        <p className="text-sm">
          <a href={value} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
            Open current PDF
          </a>
          {size > 0 && <span className="text-neutral-600"> · {formatBytes(size)}</span>}
        </p>
      )}

      <input id={id} type="file" accept="application/pdf" onChange={onFile} disabled={busy} className="block text-sm" />
      <p className="text-xs text-neutral-600">PDF only, up to 10 MB. Photos of paper documents are best exported as a PDF first.</p>
      {busy && <p className="text-sm">Uploading…</p>}
      {(message || error) && <p role="alert" className="text-sm text-red-600">{message || error}</p>}
    </div>
  );
}
