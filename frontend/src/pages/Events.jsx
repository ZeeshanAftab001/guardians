import Container from "../components/ui/Container";
import SectionHeading from "../components/ui/SectionHeading";
import EventCard from "../components/events/EventCard";
import { useFetch } from "../hooks/useFetch";
import { usePageTitle } from "../hooks/usePageTitle";

export default function Events() {
  usePageTitle("Events");
  const { data, loading, error } = useFetch("/events");

  const upcoming = data?.upcoming ?? [];
  const past = data?.past ?? [];

  return (
    <Container className="max-w-3xl pb-16">
      <SectionHeading>Events</SectionHeading>

      {loading && <p className="text-center">Loading…</p>}
      {error && !loading && <p className="text-center">Events could not be loaded. Please try again later.</p>}

      {!loading && !error && (
        <>
          <h2 className="mb-4 text-2xl font-bold">Upcoming</h2>
          {upcoming.length === 0 ? (
            <p className="text-neutral-300">No upcoming events right now. Check back soon.</p>
          ) : (
            <ul className="space-y-4">{upcoming.map((e) => <EventCard key={e.id} event={e} />)}</ul>
          )}

          {past.length > 0 && (
            <>
              <h2 className="mb-4 mt-12 text-2xl font-bold">Past events</h2>
              <ul className="space-y-4">{past.map((e) => <EventCard key={e.id} event={e} past />)}</ul>
            </>
          )}
        </>
      )}
    </Container>
  );
}
