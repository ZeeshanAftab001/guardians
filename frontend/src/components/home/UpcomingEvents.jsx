import { Link } from "react-router-dom";
import { useFetch } from "../../hooks/useFetch";
import Container from "../ui/Container";
import SectionHeading from "../ui/SectionHeading";
import EventCard from "../events/EventCard";

export default function UpcomingEvents() {
  const { data } = useFetch("/events");
  const events = data?.upcoming?.slice(0, 3) ?? [];
  if (!events.length) return null;

  return (
    <section aria-labelledby="events-heading" className="pb-16">
      <SectionHeading id="events-heading">Upcoming Events</SectionHeading>
      <Container>
        <ul className="mx-auto max-w-3xl space-y-4">
          {events.map((e) => <EventCard key={e.id} event={e} />)}
        </ul>
        <p className="mt-8 text-center">
          <Link to="/events" className="font-semibold text-brand-gold underline">All events</Link>
        </p>
      </Container>
    </section>
  );
}
