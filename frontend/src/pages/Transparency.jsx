import { Link } from "react-router-dom";
import Container from "../components/ui/Container";
import SectionHeading from "../components/ui/SectionHeading";
import Button from "../components/ui/Button";
import { useSite } from "../context/SiteContext";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";
import { formatBytes, paragraphs } from "../lib/format";

const action = "rounded-lg border border-brand-gold px-4 py-2 text-sm font-semibold text-brand-gold hover:bg-brand-gold hover:text-black";

function DocumentItem({ doc }) {
  const size = formatBytes(doc.file_size);
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-gold/40 p-4">
      <div className="min-w-0">
        <h3 className="text-lg font-bold">{doc.title}</h3>
        {doc.description && <p className="mt-1 text-sm text-neutral-300">{doc.description}</p>}
        <p className="mt-1 text-xs text-neutral-400">PDF{size && ` · ${size}`}</p>
      </div>
      <div className="flex gap-3">
        <a href={doc.file_path} target="_blank" rel="noopener noreferrer" className={action}>
          View<span className="sr-only">: {doc.title}</span>
        </a>
        <a href={doc.file_path} download className={action}>
          Download<span className="sr-only">: {doc.title}</span>
        </a>
      </div>
    </li>
  );
}

function Group({ title, docs }) {
  if (!docs.length) return null;
  return (
    <section className="mt-10" aria-label={title}>
      <h2 className="mb-4 text-2xl font-bold text-brand-gold">{title}</h2>
      <ul className="space-y-3">{docs.map((d) => <DocumentItem key={d.id} doc={d} />)}</ul>
    </section>
  );
}

export default function Transparency() {
  usePageTitle("Transparency & Reports");
  const { get } = useSite();
  const { data, loading, error } = useFetch("/documents");

  const docs = data ?? [];
  const certificates = docs.filter((d) => d.type === "certificate");
  const other = docs.filter((d) => d.type === "other");

  // reports grouped by year, newest first (the API already sorts them)
  const reports = docs.filter((d) => d.type === "report");
  const byYear = reports.reduce((acc, d) => {
    const key = d.year ?? "Other reports";
    (acc[key] ||= []).push(d);
    return acc;
  }, {});
  const yearKeys = Object.keys(byYear).sort((a, b) => {
    if (a === "Other reports") return 1;
    if (b === "Other reports") return -1;
    return Number(b) - Number(a);
  });

  const intro = get("trust.intro");
  const registeredWith = get("trust.registered_with");
  const regNumber = get("trust.registration_number");
  const hasDetails = registeredWith || regNumber;

  return (
    <Container className="max-w-4xl pb-16">
      <SectionHeading>Transparency</SectionHeading>

      {intro && (
        <div className="space-y-4 text-lg leading-relaxed">
          {paragraphs(intro).map((p, i) => <p key={i}>{p}</p>)}
        </div>
      )}

      {hasDetails && (
        <dl className="mt-8 grid gap-4 rounded-2xl border border-brand-gold/40 p-5 sm:grid-cols-2">
          {registeredWith && (
            <div>
              <dt className="text-sm text-neutral-300">Registered with</dt>
              <dd className="text-lg font-semibold">{registeredWith}</dd>
            </div>
          )}
          {regNumber && (
            <div>
              <dt className="text-sm text-neutral-300">Registration number</dt>
              <dd className="text-lg font-semibold">{regNumber}</dd>
            </div>
          )}
        </dl>
      )}

      {loading && <p className="mt-10 text-center">Loading…</p>}
      {error && !loading && <p className="mt-10 text-center">Documents could not be loaded. Please try again later.</p>}

      <Group title="Registration certificate" docs={certificates} />
      {yearKeys.map((key) => (
        <Group key={key} title={key === "Other reports" ? key : `Reports ${key}`} docs={byYear[key]} />
      ))}
      <Group title="Other documents" docs={other} />

      {!loading && !error && docs.length === 0 && !hasDetails && !intro && (
        <p className="mt-10 text-center text-neutral-300">Documents will be published here soon.</p>
      )}

      <div className="mt-12 text-center">
        <Button as={Link} to="/#donate">Support our work</Button>
      </div>
    </Container>
  );
}
