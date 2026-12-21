import { useSite } from "../../context/SiteContext";

function Row({ text }) {
  return Array.from({ length: 6 }, (_, i) => (
    <span key={i} className="flex items-center gap-4 pr-4 text-xl font-semibold sm:text-2xl">
      {text}
      <span className="h-4 w-4 rounded-full bg-brand-gold" aria-hidden="true" />
    </span>
  ));
}

export default function Ticker() {
  const { get } = useSite();
  const text = get("site.tagline");
  if (!text) return null;

  return (
    <section className="overflow-hidden border-y border-white bg-black py-2" aria-label={text}>
      <div className="marquee-track flex w-max" aria-hidden="true">
        <Row text={text} />
        <Row text={text} />
      </div>
    </section>
  );
}
