import { Link } from "react-router-dom";
import { useFetch } from "../../hooks/useFetch";
import Container from "../ui/Container";
import SectionHeading from "../ui/SectionHeading";
import PostCard from "../news/PostCard";

export default function LatestNews() {
  const { data: posts } = useFetch("/posts/latest");
  if (!posts?.length) return null;

  return (
    <section aria-labelledby="news-heading" className="pb-16">
      <SectionHeading id="news-heading">Latest News</SectionHeading>
      <Container>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
        </ul>
        <p className="mt-8 text-center">
          <Link to="/news" className="font-semibold text-brand-gold underline">All news</Link>
        </p>
      </Container>
    </section>
  );
}
