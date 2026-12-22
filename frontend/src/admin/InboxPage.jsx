import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, download } from "../lib/api";

const TABS = [
  { key: "donations", label: "Donations" },
  { key: "volunteers", label: "Volunteers" },
  { key: "messages", label: "Messages" },
  { key: "subscribers", label: "Subscribers" },
];

// query parameter the API filters on, and the choices shown in the dropdown
const FILTERS = {
  donations: { param: "status", options: [["", "All"], ["pending", "Pending"], ["confirmed", "Confirmed"], ["rejected", "Rejected"]] },
  volunteers: { param: "is_contacted", options: [["", "All"], ["0", "Not contacted yet"], ["1", "Contacted"]] },
  messages: { param: "is_read", options: [["", "All"], ["0", "Unread"], ["1", "Read"]] },
};

const btn = "rounded-lg border px-3 py-1.5 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-40";
const link = "text-sm font-semibold underline";

const fmtDate = (iso) => new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const fmtMoney = (n) => `PKR ${new Intl.NumberFormat("en-PK").format(n)}`;
const telHref = (phone) => `tel:${phone.replace(/[^\d+]/g, "")}`;

// 0300… → 92300…, so the WhatsApp link works for local numbers
function waHref(phone) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.startsWith("0") ? "92" + digits.slice(1) : digits}`;
}

function ContactLinks({ phone }) {
  if (!phone) return null;
  return (
    <span className="flex gap-3">
      <a className={link} href={telHref(phone)}>Call</a>
      <a className={link} href={waHref(phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
    </span>
  );
}

function Card({ highlight, children }) {
  return (
    <li className={`space-y-2 rounded-2xl bg-white p-4 shadow-sm ${highlight ? "border-l-4 border-brand-gold" : ""}`}>
      {children}
    </li>
  );
}

function DonationRow({ item, onPatch, onDelete }) {
  return (
    <Card highlight={item.status === "pending"}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{item.name} · {fmtMoney(item.amount)}</p>
          <p className="text-sm text-neutral-600">
            {item.method === "bank" ? "Bank transfer" : "easypaisa"}
            {item.transaction_id && ` · Transaction ${item.transaction_id}`}
            {" · "}{fmtDate(item.created_at)}
          </p>
        </div>
        <label className="text-sm font-medium">
          Status{" "}
          <select
            value={item.status}
            onChange={(e) => onPatch(item.id, { status: e.target.value })}
            className="rounded-lg bg-brand-gray px-2 py-1 text-black"
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
      </div>
      <p className="flex flex-wrap items-center gap-3 text-sm">{item.contact} <ContactLinks phone={item.contact} /></p>
      {item.message && <p className="whitespace-pre-wrap text-sm">{item.message}</p>}
      <button type="button" className={`${btn} text-red-600`} onClick={() => onDelete(item)}>Delete</button>
    </Card>
  );
}

function VolunteerRow({ item, onPatch, onDelete }) {
  return (
    <Card highlight={!item.is_contacted}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{item.name} · {item.city}</p>
          <p className="text-sm text-neutral-600">
            {item.availability && `${item.availability} · `}{fmtDate(item.created_at)}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={item.is_contacted} onChange={(e) => onPatch(item.id, { is_contacted: e.target.checked })} />
          Contacted
        </label>
      </div>
      <p className="flex flex-wrap items-center gap-3 text-sm">{item.phone} <ContactLinks phone={item.phone} /></p>
      {item.skills && <p className="whitespace-pre-wrap text-sm">{item.skills}</p>}
      <button type="button" className={`${btn} text-red-600`} onClick={() => onDelete(item)}>Delete</button>
    </Card>
  );
}

function MessageRow({ item, onPatch, onDelete }) {
  const subject = encodeURIComponent("Re: your message to The Guardians");
  return (
    <Card highlight={!item.is_read}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{item.name}</p>
          <p className="text-sm text-neutral-600">
            <a className="underline" href={`mailto:${item.email}?subject=${subject}`}>{item.email}</a>
            {" · "}{fmtDate(item.created_at)}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={item.is_read} onChange={(e) => onPatch(item.id, { is_read: e.target.checked })} />
          Read
        </label>
      </div>
      <p className="whitespace-pre-wrap">{item.message}</p>
      <div className="flex gap-2">
        <a className={btn} href={`mailto:${item.email}?subject=${subject}`}>Reply by email</a>
        <button type="button" className={`${btn} text-red-600`} onClick={() => onDelete(item)}>Delete</button>
      </div>
    </Card>
  );
}

function SubscriberRow({ item, onDelete }) {
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold">
            {item.email}
            {item.unsubscribed_at && (
              <span className="ml-2 rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-semibold">Unsubscribed</span>
            )}
          </p>
          <p className="text-sm text-neutral-600">{fmtDate(item.created_at)}</p>
        </div>
        <button type="button" className={`${btn} text-red-600`} onClick={() => onDelete(item)}>Remove</button>
      </div>
    </Card>
  );
}

const ROWS = { donations: DonationRow, volunteers: VolunteerRow, messages: MessageRow, subscribers: SubscriberRow };

/**
 * One tab's list. It is rendered with key={tab}, so switching tabs creates a fresh component:
 * rows from one tab can never be drawn with another tab's row layout.
 */
function InboxList({ tab }) {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ lastPage: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const query = new URLSearchParams({ page });
    if (filter && FILTERS[tab]) query.set(FILTERS[tab].param, filter);

    api(`/admin/inbox/${tab}?${query}`, { signal: controller.signal })
      .then((res) => {
        setRows(res.data);
        setMeta({ lastPage: res.last_page, total: res.total });
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [tab, page, filter, reloadKey]);

  async function patch(id, body) {
    try {
      const updated = await api(`/admin/inbox/${tab}/${id}`, { method: "PATCH", body });
      setRows((list) => list.map((r) => (r.id === id ? updated : r)));
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(item) {
    if (!window.confirm("Delete this entry permanently?")) return;
    try {
      await api(`/admin/inbox/${tab}/${item.id}`, { method: "DELETE" });
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else setReloadKey((k) => k + 1);
    } catch (e) {
      setError(e.message);
    }
  }

  async function exportCsv() {
    try {
      await download("/admin/inbox/subscribers/export", "subscribers.csv");
    } catch (e) {
      setError(e.message);
    }
  }

  const Row = ROWS[tab];
  const filterDef = FILTERS[tab];

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {filterDef ? (
          <label className="text-sm font-medium">
            Show{" "}
            <select
              value={filter}
              onChange={(e) => { setFilter(e.target.value); setPage(1); }}
              className="rounded-lg bg-white px-3 py-2"
            >
              {filterDef.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        ) : (
          <button type="button" className={btn} onClick={exportCsv}>Export CSV</button>
        )}
        <p className="text-sm text-neutral-600">{meta.total} total</p>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {loading && <p className="mt-6">Loading…</p>}
      {!loading && !error && rows.length === 0 && <p className="mt-6 text-neutral-600">Nothing here yet.</p>}

      <ul className="mt-4 space-y-3">
        {rows.map((item) => (
          <Row key={item.id} item={item} onPatch={patch} onDelete={remove} />
        ))}
      </ul>

      {meta.lastPage > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4">
          <button type="button" className={btn} onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</button>
          <span className="text-sm">Page {page} of {meta.lastPage}</span>
          <button type="button" className={btn} onClick={() => setPage(page + 1)} disabled={page >= meta.lastPage}>Next</button>
        </nav>
      )}
    </>
  );
}

export default function InboxPage() {
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab = TABS.some((t) => t.key === requested) ? requested : "donations";

  return (
    <>
      <h1 className="text-2xl font-bold">Inbox</h1>

      <div role="tablist" aria-label="Inbox sections" className="mt-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setParams({ tab: t.key }, { replace: true })}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === t.key ? "bg-brand-gold text-black" : "bg-white hover:bg-neutral-100"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <InboxList key={tab} tab={tab} />
    </>
  );
}
