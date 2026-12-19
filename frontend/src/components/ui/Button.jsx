export default function Button({ as: Tag = "button", className = "", ...props }) {
  return (
    <Tag
      className={`inline-flex items-center justify-center rounded-xl bg-brand-gold px-6 py-3
        font-semibold text-black transition hover:brightness-110 disabled:opacity-60
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-white ${className}`}
      {...props}
    />
  );
}
