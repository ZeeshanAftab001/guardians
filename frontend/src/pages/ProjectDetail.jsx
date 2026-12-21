import { Link, useParams } from "react-router-dom";
import Container from "../components/ui/Container";
import Button from "../components/ui/Button";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";
import NotFound from "./NotFound";

const LABEL = { ongoing: "Ongoing", completed: "Completed" };

const formatDate = (iso) =>
  iso
    ? new Intl.DateTimeFormat("en-GB", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(iso))
    : null;

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: project, loading } = useFetch(`/projects/${slug}`);
  usePageTitle(project?.title);

  if (loading) return <Container className="py-20 text-center">Loading…</Container>;
  if (!project) return <NotFound />;

  const meta = [project.location, LABEL[project.status], formatDate(project.project_date)].filter(Boolean);

  return (
    <Container className="max-w-4xl pb-16 pt-10">
      <Link to="/projects" className="text-sm text-brand-gold hover:underline">← All projects</Link>

      <h1 className="mt-4 font-heading text-4xl text-brand-gold sm:text-6xl">{project.title}</h1>
      {meta.length > 0 && <p className="mt-2 text-neutral-300">{meta.join(" · ")}</p>}

      {project.cover_image && (
        <img src={project.cover_image} alt={project.title} className="mt-6 w-full rounded-2xl" />
      )}

      {project.description && (
        <div className="mt-8 space-y-4 text-lg leading-relaxed">
          {project.description.split(/\n\s*\n/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      )}

      {project.images?.length > 0 && (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {project.images.map((img) => (
            <li key={img.id}>
              <img src={img.path} alt={img.caption || project.title} className="w-full rounded-xl" loading="lazy" />
              {img.caption && <p className="mt-1 text-sm text-neutral-300">{img.caption}</p>}
            </li>
          ))}
        </ul>
      )}

      <Button as={Link} to="/#donate" className="mt-10">Support our work</Button>
    </Container>
  );
}
