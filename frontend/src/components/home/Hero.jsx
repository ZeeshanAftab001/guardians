import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../../context/SiteContext";
import Button from "../ui/Button";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Hero() {
  const { banners, get } = useSite();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length < 2 || prefersReducedMotion()) return;
    const timer = setInterval(() => setIndex((n) => (n + 1) % banners.length), 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners.length) return null;

  const banner = banners[index % banners.length];

  return (
    <section aria-label={get("site.name")} className="relative bg-black">
      <picture>
        {banner.image_mobile && <source media="(max-width: 640px)" srcSet={banner.image_mobile} />}
        <img
          src={banner.image}
          alt={banner.alt || ""}
          className="block h-auto w-full"
          fetchPriority="high"
        />
      </picture>

      {(banner.headline || banner.cta_label) && (
        <div className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-black/70 to-transparent p-6 text-center">
          {banner.headline && <h1 className="font-heading text-3xl sm:text-5xl">{banner.headline}</h1>}
          {banner.subtext && <p className="mt-2 max-w-xl">{banner.subtext}</p>}
          {banner.cta_label && (
            <Button as={Link} to={banner.cta_link || "/"} className="mt-4">
              {banner.cta_label}
            </Button>
          )}
        </div>
      )}

      {banners.length > 1 && (
        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-2">
          {banners.map((b, n) => (
            <button
              key={b.id}
              type="button"
              aria-label={`Show banner ${n + 1}`}
              aria-current={n === index}
              onClick={() => setIndex(n)}
              className={`h-2.5 w-2.5 rounded-full ${n === index ? "bg-brand-gold" : "bg-white/60"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
