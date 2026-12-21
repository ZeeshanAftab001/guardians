import { useId, useState } from "react";
import { upload } from "../../lib/api";

// kind: banner | banner_mobile | logo | favicon | project | gallery | team | general
export default function ImageUpload({ label, kind = "general", value, onChange, error }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again
    if (!file) return;

    setBusy(true);
    setMessage("");
    try {
      const result = await upload(file, kind);
      onChange(result.path, result);
    } catch (err) {
      setMessage(err.errors?.image?.[0] || err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>

      {value && (
        <div className="flex items-center gap-3">
          <img src={value} alt="" className="h-20 max-w-48 rounded border bg-white object-contain" />
          <button type="button" onClick={() => onChange("")} className="text-sm text-red-600 underline">
            Remove
          </button>
        </div>
      )}

      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onFile}
        disabled={busy}
        className="block text-sm"
      />
      {busy && <p className="text-sm">Uploading…</p>}
      {(message || error) && (
        <p role="alert" className="text-sm text-red-600">{message || error}</p>
      )}
    </div>
  );
}
