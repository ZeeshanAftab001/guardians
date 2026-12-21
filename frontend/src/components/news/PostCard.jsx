import { Link } from "react-router-dom";
import { formatDate } from "../../lib/format";

export default function PostCard({ post }) {
  return (
    <li className="overflow-hidden rounded-2xl border border-brand-gold/40">
      <Link to={`/news/${post.slug}`} className="block h-full focus-visible:outline-2 focus-visible:outline-brand-gold">
        {post.cover_thumb || post.cover_image ? (
          <img src={post.cover_thumb || post.cover_image} alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
        ) : (
          <div className="aspect-[16/10] w-full bg-neutral-900" />
        )}
        <div className="p-4">
          <p className="text-sm text-neutral-300">{formatDate(post.published_on)}</p>
          <h3 className="mt-1 text-xl font-bold text-brand-gold">{post.title}</h3>
          {post.excerpt && <p className="mt-2">{post.excerpt}</p>}
        </div>
      </Link>
    </li>
  );
}
