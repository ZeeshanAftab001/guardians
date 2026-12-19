import { Link, useSearchParams } from "react-router-dom";
import Container from "../components/ui/Container";
import SectionHeading from "../components/ui/SectionHeading";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";
import { projects as projectsData } from "../data/placeholder";

export default function Projects() {
  usePageTitle("Projects");
  const [params] = useSearchParams();
  const status = params.get("status");
  const { data, loading } = useFetch("/projects", projectsData);

  const projects = (data ?? []).filter((p) => !status || p.status === status);

  return (
    <Container className="pb-16">
      <SectionHeading>Our Projects</SectionHeading>
      {loading && <p className="text-center">Loading…</p>}
      {!loading && projects.length === 0 && <p className="text-center">No projects found.</p>}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <li key={p.slug} className="overflow-hidden rounded-2xl border border-brand-gold/40">
            <Link to={`/projects/${p.slug}`} className="block focus-visible:outline-2 focus-visible:outline-brand-gold">
              <img src={p.cover_image} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy" />
              <div className="p-4">
                <h3 className="text-xl font-bold text-brand-gold">{p.title}</h3>
                <p className="mt-1 text-sm text-neutral-300">{p.location} · {p.status}</p>
                <p className="mt-2">{p.summary}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
