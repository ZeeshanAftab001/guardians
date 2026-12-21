import { Link } from "react-router-dom";
import { dateParts, formatDateRange, formatTime } from "../../lib/format";

export default function EventCard({ event, past = false }) {
  const { day, month } = dateParts(event.event_date);
  const when = [formatDateRange(event.event_date, event.end_date), formatTime(event.event_time)].filter(Boolean).join(" · ");

  return (
    <li>
      <Link
        to={`/events/${event.slug}`}
        className={`flex gap-4 rounded-2xl border p-4 focus-visible:outline-2 focus-visible:outline-brand-gold ${
          past ? "border-neutral-700 opacity-80" : "border-brand-gold/40"
        }`}
      >
        <div
          aria-hidden="true"
          className={`grid h-16 w-16 shrink-0 place-items-center rounded-xl text-center leading-tight ${
            past ? "bg-neutral-800" : "bg-brand-gold text-black"
          }`}
        >
          <span>
            <span className="block text-2xl font-bold">{day}</span>
            <span className="block text-xs font-semibold uppercase">{month}</span>
          </span>
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-bold text-brand-gold">{event.title}</h3>
          <p className="mt-1 text-sm text-neutral-300">{when}</p>
          {event.location && <p className="text-sm text-neutral-300">{event.location}</p>}
        </div>
      </Link>
    </li>
  );
}
