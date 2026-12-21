import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import Button from "../ui/Button";
import Container from "../ui/Container";

const roundBtn =
  "grid h-11 w-11 place-items-center rounded-full border-2 border-brand-gold text-brand-gold transition hover:bg-brand-gold hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function ProjectsSlider({ projects }) {
  const [index, setIndex] = useState(0);
  if (!projects?.length) return null;

  const p = projects[index % projects.length];
  const go = (d) => setIndex((index + d + projects.length) % projects.length);

  return (
    <Container>
      <div
        className="grid items-center gap-8 md:grid-cols-2"
        role="group"
        aria-roledescription="carousel"
        aria-label="Our projects"
      >
        {p.cover_image && (
          <img
            src={p.cover_image}
            alt={`${p.title}, project photo`}
            className="mx-auto max-h-[34rem] w-full max-w-md rounded-lg object-contain"
            loading="lazy"
          />
        )}

        <div aria-live="polite" className={p.cover_image ? "" : "md:col-span-2"}>
          <h3 className="font-heading text-3xl text-brand-gold sm:text-4xl">{p.title}</h3>
          {p.location && <p className="mt-1 text-sm text-neutral-300">{p.location}</p>}
          {p.summary && <p className="mt-4 max-w-prose text-lg leading-relaxed">{p.summary}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button as={Link} to={`/projects/${p.slug}`}>Read more</Button>
            {projects.length > 1 && (
              <div className="flex items-center gap-3">
                <button type="button" className={roundBtn} onClick={() => go(-1)} aria-label="Previous project">
                  <FiArrowLeft />
                </button>
                <span className="text-sm tabular-nums">{(index % projects.length) + 1} / {projects.length}</span>
                <button type="button" className={roundBtn} onClick={() => go(1)} aria-label="Next project">
                  <FiArrowRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Container>
  );
}
