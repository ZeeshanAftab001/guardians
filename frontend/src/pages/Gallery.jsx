import { useEffect, useState } from "react";
import Container from "../components/ui/Container";
import SectionHeading from "../components/ui/SectionHeading";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";
import { gallery as galleryData } from "../data/placeholder";

export default function Gallery() {
  usePageTitle("Gallery");
  const { data: items } = useFetch("/gallery", galleryData);
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e) => e.key === "Escape" && setActive(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <Container className="pb-16">
      <SectionHeading>Our Gallery</SectionHeading>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {items?.map((img, i) => (
          <li key={img.id}>
            <button type="button" onClick={() => setActive(i)} className="block w-full" aria-label={`Open photo: ${img.caption || i + 1}`}>
              <img src={img.thumb_path || img.path} alt={img.caption || ""} className="aspect-square w-full rounded-lg object-cover" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>

      {active !== null && items[active] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-4"
          onClick={() => setActive(null)}
        >
          <figure className="max-h-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <img src={items[active].path} alt={items[active].caption || ""} className="max-h-[80vh] w-auto rounded-lg" />
            {items[active].caption && <figcaption className="mt-2 text-center text-sm">{items[active].caption}</figcaption>}
          </figure>
          <button
            type="button"
            onClick={() => setActive(null)}
            className="absolute right-4 top-4 rounded-lg bg-white px-3 py-1 font-semibold text-black"
          >
            Close
          </button>
        </div>
      )}
    </Container>
  );
}
