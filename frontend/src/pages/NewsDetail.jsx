import { Link, useParams } from "react-router-dom";
import Container from "../components/ui/Container";
import Button from "../components/ui/Button";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";
import { formatDate, paragraphs } from "../lib/format";
import NotFound from "./NotFound";

export default function NewsDetail() {
  const { slug } = useParams();
  const { data: post, loading } = useFetch(`/posts/${slug}`);
  usePageTitle(post?.title);

  if (loading) return <Container className="py-20 text-center">Loading…</Container>;
  if (!post) return <NotFound />;

  return (
    <Container className="max-w-3xl pb-16 pt-10">
      <Link to="/news" className="text-sm text-brand-gold hover:underline">← All news</Link>

      <h1 className="mt-4 font-heading text-4xl text-brand-gold sm:text-6xl">{post.title}</h1>
      <p className="mt-2 text-neutral-300">{formatDate(post.published_on)}</p>

      {post.cover_image && <img src={post.cover_image} alt="" className="mt-6 w-full rounded-2xl" />}

      <div className="mt-8 space-y-4 text-lg leading-relaxed">
        {paragraphs(post.body || post.excerpt).map((p, i) => <p key={i}>{p}</p>)}
      </div>

      <Button as={Link} to="/#donate" className="mt-10">Support our work</Button>
    </Container>
  );
}
