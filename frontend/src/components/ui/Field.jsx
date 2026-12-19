export default function Field({ label, as: Tag = "input", className = "", ...props }) {
  return (
    <label className="block text-left">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <Tag
        className={`w-full rounded-lg bg-brand-gray px-4 py-3 text-black placeholder:text-neutral-500
          focus-visible:outline-2 focus-visible:outline-brand-gold ${className}`}
        {...props}
      />
    </label>
  );
}
