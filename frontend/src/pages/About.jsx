import Container from "../components/ui/Container";
import SectionHeading from "../components/ui/SectionHeading";
import { usePageTitle } from "../hooks/usePageTitle";
import { useFetch } from "../hooks/useFetch";
import { team as teamData } from "../data/placeholder";

export default function About() {
  usePageTitle("About Us");
  const { data: team } = useFetch("/team", teamData);

  return (
    <Container className="pb-16">
      <SectionHeading>About Us</SectionHeading>
      <div className="mx-auto max-w-3xl space-y-4 text-lg leading-relaxed">
        <p>Write your story here: who you are, when and why The Guardians started, and what you do.</p>
        <p>Add your mission and vision here.</p>
      </div>

      <section id="team" className="scroll-mt-24" aria-labelledby="team-heading">
        <SectionHeading id="team-heading">Our Team</SectionHeading>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team?.map((m) => (
            <li key={m.id} className="text-center">
              <img src={m.photo} alt={m.name} className="mx-auto aspect-square w-full rounded-2xl object-cover" loading="lazy" />
              <p className="mt-3 text-lg font-semibold">{m.name}</p>
              <p className="text-sm text-brand-gold">{m.role}</p>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
