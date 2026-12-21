import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import ImageUpload from "./components/ImageUpload";

const kindFor = (key) => (key === "site.logo" ? "logo" : key === "site.favicon" ? "favicon" : "general");

export default function SettingsPage() {
  const [defs, setDefs] = useState([]);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "loading", message: "" });

  const load = useCallback((list) => {
    setDefs(list);
    setValues(Object.fromEntries(list.map((s) => [s.key, s.value ?? ""])));
  }, []);

  useEffect(() => {
    api("/admin/settings")
      .then((list) => {
        load(list);
        setStatus({ state: "idle", message: "" });
      })
      .catch((err) => setStatus({ state: "error", message: err.message }));
  }, [load]);

  const set = (key) => (value) => setValues((v) => ({ ...v, [key]: value }));

  async function onSave(e) {
    e.preventDefault();
    setStatus({ state: "saving", message: "" });
    setErrors({});
    try {
      const list = await api("/admin/settings", { method: "PUT", body: { settings: values } });
      load(list);
      setStatus({ state: "done", message: "Saved." });
    } catch (err) {
      if (err.errors) {
        setErrors(Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v[0]])));
        setStatus({ state: "error", message: "Please fix the highlighted fields." });
      } else {
        setStatus({ state: "error", message: err.message });
      }
    }
  }

  if (status.state === "loading") return <p>Loading…</p>;

  const groups = defs.reduce((acc, d) => {
    (acc[d.group] ||= []).push(d);
    return acc;
  }, {});

  return (
    <form onSubmit={onSave} className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Settings</h1>
        <div className="flex items-center gap-4">
          {status.message && (
            <p role="status" className={`text-sm font-medium ${status.state === "error" ? "text-red-600" : "text-green-700"}`}>
              {status.message}
            </p>
          )}
          <Button type="submit" disabled={status.state === "saving"}>
            {status.state === "saving" ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>

      {Object.entries(groups).map(([group, items]) => (
        <section key={group} className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">{group}</h2>

          {items.map((s) => (
            <div key={s.key}>
              {s.type === "image" ? (
                <ImageUpload
                  label={s.label}
                  kind={kindFor(s.key)}
                  value={values[s.key]}
                  onChange={set(s.key)}
                  error={errors[s.key]}
                />
              ) : (
                <>
                  <Field
                    label={s.label}
                    as={s.type === "textarea" ? "textarea" : "input"}
                    rows={s.type === "textarea" ? 5 : undefined}
                    type={s.type === "url" ? "url" : s.type === "number" ? "number" : undefined}
                    value={values[s.key]}
                    onChange={(e) => set(s.key)(e.target.value)}
                  />
                  {errors[s.key] && <p className="mt-1 text-sm text-red-600">{errors[s.key]}</p>}
                </>
              )}
            </div>
          ))}
        </section>
      ))}
    </form>
  );
}
