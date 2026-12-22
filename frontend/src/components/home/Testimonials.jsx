import { useFetch } from "../../hooks/useFetch";
import Container from "../ui/Container";
import SectionHeading from "../ui/SectionHeading";

export default function Testimonials() {
  const { data } = useFetch("/testimonials");
  if (!data?.length) return null;

  return (
    <section aria-labelledby="testimonials-heading" className="pb-16">
      <SectionHeading id="testimonials-heading">What People Say</SectionHeading>
      <Container>
        <ul className="grid gap-6 md:grid-cols-3">
          {data.slice(0, 6).map((t) => (
            <li key={t.id}>
              <figure className="flex h-full flex-col justify-between rounded-2xl border border-brand-gold/40 p-6">
                <blockquote className="text-lg leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  {t.photo && (
                    <img src={t.photo} alt="" className="h-12 w-12 rounded-full object-cover" loading="lazy" />
                  )}
                  <span>
                    <span className="block font-semibold">{t.name}</span>
                    {t.role && <span className="block text-sm text-brand-gold">{t.role}</span>}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
