import { Link, useSearchParams } from "react-router-dom";
import Container from "../components/ui/Container";
import SectionHeading from "../components/ui/SectionHeading";
import PostCard from "../components/news/PostCard";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";

const pageLink = "rounded-lg border border-brand-gold px-4 py-2 text-brand-gold hover:bg-brand-gold hover:text-black";

export default function News() {
  usePageTitle("News");
  const [params] = useSearchParams();
  const page = Math.max(1, parseInt(params.get("page") ?? "1", 10) || 1);
  const { data, loading, error } = useFetch(`/posts?page=${page}`);

  const posts = data?.data ?? [];
  const lastPage = data?.last_page ?? 1;

  return (
    <Container className="pb-16">
      <SectionHeading>News & Updates</SectionHeading>

      {loading && <p className="text-center">Loading…</p>}
      {error && !loading && <p className="text-center">News could not be loaded. Please try again later.</p>}
      {!loading && !error && posts.length === 0 && <p className="text-center">No news yet.</p>}

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => <PostCard key={p.id} post={p} />)}
      </ul>

      {lastPage > 1 && (
        <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4">
          {page > 1 && <Link to={`/news?page=${page - 1}`} className={pageLink}>Newer</Link>}
          <span className="text-sm">Page {page} of {lastPage}</span>
          {page < lastPage && <Link to={`/news?page=${page + 1}`} className={pageLink}>Older</Link>}
        </nav>
      )}
    </Container>
  );
}
