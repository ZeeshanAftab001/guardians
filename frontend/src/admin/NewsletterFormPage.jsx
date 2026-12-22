import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import { useAuth } from "./AuthContext";
import { STATUS } from "./NewslettersPage";

const outline = "rounded-xl border px-5 py-3 font-semibold hover:bg-neutral-100 disabled:opacity-50";
const firstError = (e) => (e.errors ? Object.values(e.errors)[0][0] : e.message);

export default function NewsletterFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const { admin } = useAuth();

  const [nl, setNl] = useState(null);
  const [form, setForm] = useState({ subject: "", body: "" });
  const [audience, setAudience] = useState(null);
  const [loading, setLoading] = useState(!isNew);
  const [busy, setBusy] = useState("");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState({ kind: "", text: "" });
  const [preview, setPreview] = useState("");
  const [testEmail, setTestEmail] = useState(admin.email);

  const editable = isNew || nl?.status === "draft";

  const load = useCallback(() => {
    return api(`/admin/newsletters/${id}`)
      .then((data) => {
        setNl(data);
        setForm({ subject: data.subject, body: data.body });
      })
      .catch((e) => setNotice({ kind: "error", text: e.message }))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!isNew) load();
    api("/admin/summary").then((s) => setAudience(s.subscribers)).catch(() => {});
  }, [isNew, load]);

  // while a send is running, refresh the progress every 10 seconds
  useEffect(() => {
    if (nl?.status !== "sending") return;
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, [nl?.status, load]);

  const say = (kind, text) => setNotice({ kind, text });
  const setText = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const fieldError = (k) => errors[k] && <p className="mt-1 text-sm text-red-600">{errors[k]}</p>;

  /** Saves the draft and returns its id (or null if validation failed). */
  async function save() {
    setErrors({});
    try {
      if (isNew) {
        const created = await api("/admin/newsletters", { method: "POST", body: form });
        navigate(`/admin/newsletters/${created.id}`, { replace: true });
        return created.id;
      }
      await api(`/admin/newsletters/${id}`, { method: "PUT", body: form });
      return id;
    } catch (err) {
      setErrors(Object.fromEntries(Object.entries(err.errors ?? {}).map(([k, v]) => [k, v[0]])));
      say("error", err.errors ? "Please fix the highlighted fields." : err.message);
      return null;
    }
  }

  async function run(name, fn) {
    setBusy(name);
    say("", "");
    try {
      await fn();
    } catch (err) {
      say("error", firstError(err));
    } finally {
      setBusy("");
    }
  }

  const onSave = () =>
    run("save", async () => {
      if (await save()) say("ok", "Draft saved.");
    });

  const onPreview = () =>
    run("preview", async () => {
      const savedId = await save();
      if (!savedId) return;
      const res = await api(`/admin/newsletters/${savedId}/preview`);
      setPreview(res.html);
    });

  const onTest = () =>
    run("test", async () => {
      const savedId = await save();
      if (!savedId) return;
      const res = await api(`/admin/newsletters/${savedId}/test`, { method: "POST", body: { email: testEmail } });
      say("ok", `Test email sent to ${res.sent_to}. Check the inbox and the spam folder.`);
    });

  const onStart = () =>
    run("start", async () => {
      if (!window.confirm(`Send "${form.subject}" to ${audience ?? "all"} subscribers? This cannot be undone.`)) return;
      const savedId = await save();
      if (!savedId) return;
      const started = await api(`/admin/newsletters/${savedId}/start`, { method: "POST" });
      setNl(started);
      say("ok", "Sending has started. Emails go out in small batches.");
      if (isNew) navigate(`/admin/newsletters/${savedId}`, { replace: true });
      else await load();
    });

  const action = (name, path, okText) =>
    run(name, async () => {
      const res = await api(`/admin/newsletters/${id}/${path}`, { method: "POST" });
      if (path === "send-batch") {
        say(res.note ? "error" : "ok", `Sent ${res.sent}, failed ${res.failed}, ${res.pending} left.${res.note ? " " + res.note : ""}`);
      } else {
        say("ok", okText);
      }
      await load();
    });

  if (loading) return <p>Loading…</p>;

  const stats = nl?.stats;
  const finished = stats ? stats.sent + stats.failed + stats.skipped : 0;
  const percent = stats?.total ? Math.round((finished / stats.total) * 100) : 0;
  const [statusLabel, statusTone] = STATUS[nl?.status ?? "draft"];

  return (
    <div className="space-y-6">
      <Link to="/admin/newsletters" className="text-sm underline">← All newsletters</Link>

      <section className="space-y-5 rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">{isNew ? "Write a newsletter" : editable ? "Edit newsletter" : nl.subject}</h1>
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusTone}`}>{statusLabel}</span>
        </div>

        {editable ? (
          <>
            <div>
              <Field label="Subject" value={form.subject} onChange={setText("subject")} maxLength={200} required />
              {fieldError("subject")}
            </div>
            <div>
              <Field
                label="Message (leave a blank line between paragraphs; web links become clickable)"
                as="textarea"
                rows={14}
                value={form.body}
                onChange={setText("body")}
              />
              {fieldError("body")}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={onSave} disabled={!!busy}>{busy === "save" ? "Saving…" : "Save draft"}</Button>
              <button type="button" className={outline} onClick={onPreview} disabled={!!busy}>
                {busy === "preview" ? "Loading…" : "Preview"}
              </button>
            </div>

            <div className="space-y-3 rounded-xl border p-4">
              <h2 className="font-semibold">1. Send yourself a test</h2>
              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-64 flex-1">
                  <Field label="Email address" type="email" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} />
                </div>
                <button type="button" className={outline} onClick={onTest} disabled={!!busy || !form.subject || !form.body}>
                  {busy === "test" ? "Sending…" : "Send test"}
                </button>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-brand-gold p-4">
              <h2 className="font-semibold">2. Send to subscribers</h2>
              <p className="text-sm text-neutral-600">
                {audience == null ? "" : `${audience} active subscriber${audience === 1 ? "" : "s"} will receive this. `}
                Emails go out in small batches to stay within your hosting limits, so a large list takes a while.
              </p>
              <Button onClick={onStart} disabled={!!busy || !form.subject || !form.body || audience === 0}>
                {busy === "start" ? "Starting…" : "Send newsletter"}
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="whitespace-pre-wrap rounded-xl bg-neutral-50 p-4 text-sm">{nl.body}</div>

            {stats && (
              <div>
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span>{finished} of {stats.total} processed ({percent}%)</span>
                  <span className="text-neutral-600">
                    {stats.sent} sent · {stats.pending} waiting · {stats.failed} failed · {stats.skipped} skipped (unsubscribed)
                  </span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-neutral-200" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full bg-brand-gold transition-all" style={{ width: `${percent}%` }} />
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {nl.status === "sending" && (
                <>
                  <Button onClick={() => action("batch", "send-batch")} disabled={!!busy}>
                    {busy === "batch" ? "Sending…" : "Send next batch now"}
                  </Button>
                  <button type="button" className={outline} onClick={() => action("pause", "pause", "Paused.")} disabled={!!busy}>Pause</button>
                </>
              )}
              {nl.status === "paused" && (
                <Button onClick={() => action("resume", "resume", "Resumed.")} disabled={!!busy}>Resume</Button>
              )}
              {stats?.failed > 0 && (
                <button type="button" className={outline} onClick={() => action("retry", "retry-failed", "Failed emails will be tried again.")} disabled={!!busy}>
                  Retry {stats.failed} failed
                </button>
              )}
            </div>

            {nl.status === "sending" && (
              <p className="text-sm text-neutral-600">
                Batches are sent automatically once a minute by the server's scheduler. If nothing moves, press "Send next batch now".
              </p>
            )}

            {nl.failures?.length > 0 && (
              <div>
                <h2 className="font-semibold">Failed emails</h2>
                <ul className="mt-2 space-y-1 text-sm">
                  {nl.failures.map((f) => (
                    <li key={f.email}><span className="font-medium">{f.email}</span> <span className="text-red-600">{f.error}</span></li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {notice.text && (
          <p role={notice.kind === "error" ? "alert" : "status"} className={`text-sm font-medium ${notice.kind === "error" ? "text-red-600" : "text-green-700"}`}>
            {notice.text}
          </p>
        )}
      </section>

      {preview && (
        <section>
          <h2 className="mb-2 font-semibold">Preview</h2>
          <iframe title="Email preview" sandbox="" srcDoc={preview} className="h-[36rem] w-full rounded-xl border bg-white" />
        </section>
      )}
    </div>
  );
}
