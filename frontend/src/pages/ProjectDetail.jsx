import { Link, useParams } from "react-router-dom";
import Container from "../components/ui/Container";
import Button from "../components/ui/Button";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";
import { projects as projectsData } from "../data/placeholder";
import NotFound from "./NotFound";

export default function ProjectDetail() {
  const { slug } = useParams();
  const fallback = projectsData.find((p) => p.slug === slug) ?? null;
  const { data: project, loading } = useFetch(`/projects/${slug}`, fallback);
  usePageTitle(project?.title);

  if (loading) return <Container className="py-20 text-center">Loading…</Container>;
  if (!project) return <NotFound />;

  return (
    <Container className="max-w-4xl pb-16 pt-10">
      <Link to="/projects" className="text-sm text-brand-gold hover:underline">← All projects</Link>
      <h1 className="mt-4 font-heading text-4xl text-brand-gold sm:text-6xl">{project.title}</h1>
      <p className="mt-2 text-neutral-300">{project.location} · {project.status}</p>
      <img src={project.cover_image} alt={project.title} className="mt-6 w-full rounded-2xl" />

      <div className="mt-8 space-y-4 text-lg leading-relaxed">
        {project.description?.split("\n\n").map((para, i) => <p key={i}>{para}</p>)}
      </div>

      {project.images?.length > 1 && (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {project.images.map((img) => (
            <li key={img.path}>
              <img src={img.thumb_path || img.path} alt={img.caption || project.title} className="w-full rounded-xl" loading="lazy" />
              {img.caption && <p className="mt-1 text-sm text-neutral-300">{img.caption}</p>}
            </li>
          ))}
        </ul>
      )}

      <Button as={Link} to="/#donate" className="mt-10">Support our work</Button>
    </Container>
  );
}
