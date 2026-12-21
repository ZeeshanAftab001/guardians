import { useSite } from "../../context/SiteContext";
import Container from "../ui/Container";

export default function ImpactStats() {
  const { stats } = useSite();
  if (!stats.length) return null;

  return (
    <section aria-label="Our impact">
      <Container>
        <dl className="grid grid-cols-2 gap-6 py-10 text-center md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.id}>
              <dd className="font-heading text-4xl text-brand-gold sm:text-5xl">{s.value}</dd>
              <dt className="mt-1 text-sm">{s.label}</dt>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
