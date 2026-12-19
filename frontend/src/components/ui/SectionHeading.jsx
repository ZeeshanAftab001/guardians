export default function SectionHeading({ children, id }) {
  return (
    <div className="my-12 text-center">
      <h2 id={id} className="font-heading text-5xl uppercase tracking-wide text-brand-gold md:text-7xl">
        {children}
      </h2>
      <div className="mx-auto mt-4 h-px w-3/4 max-w-xl bg-brand-gold" />
    </div>
  );
}
