import { useCallback, useEffect, useRef, useState } from "react";
import Container from "../components/ui/Container";
import SectionHeading from "../components/ui/SectionHeading";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";

export default function Gallery() {
  usePageTitle("Gallery");
  const { data: items, loading, error } = useFetch("/gallery");
  const [active, setActive] = useState(null);
  const closeRef = useRef(null);
  const openerRef = useRef(null);

  const count = items?.length ?? 0;

  const close = useCallback(() => {
    setActive(null);
    openerRef.current?.focus();
  }, []);

  const step = useCallback((d) => setActive((i) => (i + d + count) % count), [count]);

  useEffect(() => {
    if (active === null) return;

    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [active === null, close, step]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = active !== null ? items?.[active] : null;
  const navBtn =
    "absolute top-1/2 -translate-y-1/2 rounded-full bg-white px-4 py-3 text-lg font-bold text-black hover:bg-brand-gold";

  return (
    <Container className="pb-16">
      <SectionHeading>Our Gallery</SectionHeading>

      {loading && <p className="text-center">Loading…</p>}
      {error && !loading && <p className="text-center">The gallery could not be loaded. Please try again later.</p>}
      {!loading && !error && count === 0 && <p className="text-center">Photos coming soon.</p>}

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {items?.map((img, i) => (
          <li key={img.id}>
            <button
              type="button"
              onClick={(e) => {
                openerRef.current = e.currentTarget;
                setActive(i);
              }}
              className="block w-full"
              aria-label={`Open photo ${i + 1}${img.caption ? `: ${img.caption}` : ""}`}
            >
              <img
                src={img.thumb_path || img.path}
                alt={img.caption || ""}
                className="aspect-square w-full rounded-lg object-cover"
                loading="lazy"
              />
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-4"
          onClick={close}
        >
          <figure className="max-h-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <img src={current.path} alt={current.caption || ""} className="max-h-[80vh] w-auto rounded-lg" />
            {current.caption && <figcaption className="mt-2 text-center text-sm">{current.caption}</figcaption>}
          </figure>

          {count > 1 && (
            <>
              <button type="button" className={`${navBtn} left-3`} onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous photo">‹</button>
              <button type="button" className={`${navBtn} right-3`} onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next photo">›</button>
            </>
          )}

          <button
            ref={closeRef}
            type="button"
            onClick={(e) => { e.stopPropagation(); close(); }}
            className="absolute right-4 top-4 rounded-lg bg-white px-3 py-1 font-semibold text-black"
          >
            Close
          </button>
        </div>
      )}
    </Container>
  );
}
