import { Link, useParams } from "react-router-dom";
import Container from "../components/ui/Container";
import Button from "../components/ui/Button";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";
import { formatDateRange, formatTime, paragraphs } from "../lib/format";
import NotFound from "./NotFound";

export default function EventDetail() {
  const { slug } = useParams();
  const { data: event, loading } = useFetch(`/events/${slug}`);
  usePageTitle(event?.title);

  if (loading) return <Container className="py-20 text-center">Loading…</Container>;
  if (!event) return <NotFound />;

  const when = [formatDateRange(event.event_date, event.end_date), formatTime(event.event_time)].filter(Boolean).join(" · ");

  return (
    <Container className="max-w-3xl pb-16 pt-10">
      <Link to="/events" className="text-sm text-brand-gold hover:underline">← All events</Link>

      <h1 className="mt-4 font-heading text-4xl text-brand-gold sm:text-6xl">{event.title}</h1>
      <p className="mt-2 text-lg">{when}</p>
      {event.location && <p className="text-neutral-300">{event.location}</p>}

      {event.cover_image && <img src={event.cover_image} alt="" className="mt-6 w-full rounded-2xl" />}

      <div className="mt-8 space-y-4 text-lg leading-relaxed">
        {paragraphs(event.description).map((p, i) => <p key={i}>{p}</p>)}
      </div>

      <Button as={Link} to="/volunteer" className="mt-10">Volunteer with us</Button>
    </Container>
  );
}
