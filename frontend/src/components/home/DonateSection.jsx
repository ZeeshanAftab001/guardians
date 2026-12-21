import { useState } from "react";
import { Link } from "react-router-dom";
import { FiCheck, FiChevronDown, FiCopy } from "react-icons/fi";
import { useSite } from "../../context/SiteContext";
import { useSubmit } from "../../hooks/useSubmit";
import Button from "../ui/Button";
import Container from "../ui/Container";
import Field from "../ui/Field";
import FormStatus from "../ui/FormStatus";
import Honeypot from "../ui/Honeypot";

function CopyRow({ label, value }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable; the text is still visible to select */
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div>
        <p className="text-xs text-neutral-600">{label}</p>
        <p className="break-all font-semibold">{value}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-black text-white hover:bg-neutral-800"
      >
        {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
      </button>
    </div>
  );
}

function PaymentCard({ title, tone, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex w-full items-center justify-between px-5 py-5 text-left text-xl font-bold text-black sm:text-2xl ${tone}`}
      >
        {title}
        <FiChevronDown aria-hidden="true" className={`transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="divide-y divide-neutral-200 bg-white px-5 py-3 text-black">{children}</div>}
    </div>
  );
}

export default function DonateSection() {
  const { get } = useSite();
  const [status, submit] = useSubmit(
    "/donations",
    "Thank you! We received your details and will confirm your donation shortly."
  );

  const easypaisa = { title: get("pay.easypaisa_title"), number: get("pay.easypaisa_number") };
  const bank = {
    name: get("pay.bank_name", "Bank"),
    title: get("pay.bank_title"),
    number: get("pay.bank_number"),
    iban: get("pay.bank_iban"),
  };
  const hasEasypaisa = Boolean(easypaisa.number);
  const hasBank = Boolean(bank.number || bank.iban);
  const note = get("donate.note");

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const ok = await submit(Object.fromEntries(new FormData(form)));
    if (ok) form.reset();
  }

  if (!hasEasypaisa && !hasBank) {
    return (
      <Container>
        <p className="pb-16 text-center">
          To donate, please <Link to="/contact" className="text-brand-gold underline">contact us</Link>.
        </p>
      </Container>
    );
  }

  return (
    <Container>
      <div className="grid items-start gap-8 pb-16 md:grid-cols-2">
        <div className="space-y-4">
          {hasEasypaisa && (
            <PaymentCard title="Donate on easypaisa" tone="bg-brand-gray">
              <CopyRow label="Account title" value={easypaisa.title} />
              <CopyRow label="Account number" value={easypaisa.number} />
            </PaymentCard>
          )}
          {hasBank && (
            <PaymentCard title={`Donate on ${bank.name}`} tone="bg-brand-gold">
              <CopyRow label="Account title" value={bank.title} />
              <CopyRow label="Account number" value={bank.number} />
              <CopyRow label="IBAN" value={bank.iban} />
            </PaymentCard>
          )}
          <p className="text-sm text-neutral-300">
            {note || "After you donate, fill in the form so our team can confirm and thank you."}
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 rounded-3xl bg-neutral-100 p-6 text-black">
          <h3 className="text-center text-xl font-bold">I have donated</h3>
          <Field label="Name" name="name" placeholder="Your name" required maxLength={150} />
          <Field label="Contact" name="contact" placeholder="+92 3XX XXXXXXX" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount (PKR)" name="amount" type="number" min="1" inputMode="numeric" required />
            <Field label="Paid via" name="method" as="select" defaultValue={hasEasypaisa ? "easypaisa" : "bank"}>
              {hasEasypaisa && <option value="easypaisa">easypaisa</option>}
              {hasBank && <option value="bank">{bank.name}</option>}
            </Field>
          </div>
          <Field label="Transaction ID (optional)" name="transaction_id" maxLength={100} />
          <Field label="Message (optional)" name="message" as="textarea" rows={3} maxLength={1000} />
          <Honeypot />
          <Button type="submit" className="w-full" disabled={status.state === "sending"}>
            {status.state === "sending" ? "Sending…" : "Send donation details"}
          </Button>
          <FormStatus status={status} />
        </form>
      </div>
    </Container>
  );
}
