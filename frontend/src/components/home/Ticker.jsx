import { SITE } from "../../config/site";

function Row() {
  return Array.from({ length: 6 }, (_, i) => (
    <span key={i} className="flex items-center gap-4 pr-4 text-xl font-semibold sm:text-2xl">
      {SITE.tagline}
      <span className="h-4 w-4 rounded-full bg-brand-gold" aria-hidden="true" />
    </span>
  ));
}

export default function Ticker() {
  return (
    <section className="overflow-hidden border-y border-white bg-black py-2" aria-label={SITE.tagline}>
      <div className="marquee-track flex w-max" aria-hidden="true">
        <Row />
        <Row />
      </div>
    </section>
  );
}
