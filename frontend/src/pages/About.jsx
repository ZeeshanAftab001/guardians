import Container from "../components/ui/Container";
import SectionHeading from "../components/ui/SectionHeading";
import { useSite } from "../context/SiteContext";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";

const paragraphs = (text) => text.split(/\n\s*\n/).filter(Boolean);

function Prose({ title, text }) {
  if (!text) return null;
  return (
    <section className="mx-auto mt-8 max-w-3xl">
      {title && <h2 className="mb-3 text-2xl font-bold text-brand-gold">{title}</h2>}
      <div className="space-y-4 text-lg leading-relaxed">
        {paragraphs(text).map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </section>
  );
}

export default function About() {
  usePageTitle("About Us");
  const { get } = useSite();
  const { data: team } = useFetch("/team");

  return (
    <Container className="pb-16">
      <SectionHeading>About Us</SectionHeading>

      <Prose text={get("about.story")} />
      <Prose title="Our mission" text={get("about.mission")} />

      {team?.length > 0 && (
        <section id="team" className="scroll-mt-24" aria-labelledby="team-heading">
          <SectionHeading id="team-heading">Our Team</SectionHeading>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((m) => (
              <li key={m.id} className="text-center">
                {m.photo ? (
                  <img
                    src={m.photo}
                    alt={m.name}
                    className="mx-auto aspect-square w-full rounded-2xl object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="mx-auto grid aspect-square w-full place-items-center rounded-2xl bg-neutral-900 font-heading text-6xl text-brand-gold"
                  >
                    {m.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <p className="mt-3 text-lg font-semibold">{m.name}</p>
                {m.role && <p className="text-sm text-brand-gold">{m.role}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
