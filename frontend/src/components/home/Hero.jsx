export default function Hero() {
  return (
    <section aria-label="The Guardians: for people, with people">
      <picture>
        <source media="(max-width: 640px)" srcSet="/images/hero-mobile.webp" />
        <img
          src="/images/hero.png"
          alt="The Guardians volunteers wearing the organization's black and gold shirts"
          className="block h-auto w-full"
          fetchPriority="high"
        />
      </picture>
    </section>
  );
}
