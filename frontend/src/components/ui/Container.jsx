export default function Container({ as: Tag = "div", className = "", ...props }) {
  return <Tag className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`} {...props} />;
}
