import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "./AuthContext";

const manage = [
  ["/admin/projects", "Projects", "Add and edit projects, cover images and gallery photos."],
  ["/admin/banners", "Banners", "Home page hero images, with an optional headline and button."],
  ["/admin/stats", "Impact stats", "The numbers shown under the hero."],
  ["/admin/videos", "Videos", "YouTube videos shown on the home page."],
  ["/admin/gallery", "Gallery", "Photos for the Gallery page."],
  ["/admin/team", "Team", "People shown on the About page."],
  ["/admin/settings", "Settings", "Logo, contact details, social links, donation accounts and About text."],
  ["/admin/posts", "News", "Write news and updates."],
  ["/admin/events", "Events", "Add upcoming events. Past ones move to the archive automatically."],
  ["/admin/documents", "Reports & documents", "PDF reports and the registration certificate for the Transparency page."],
  ["/admin/testimonials", "Testimonials", "Quotes from beneficiaries and volunteers."],
  ["/admin/newsletters", "Newsletter", "Write and send emails to your subscribers."],
];

const counters = [
  ["pending_donations", "Donations to confirm", "/admin/inbox?tab=donations"],
  ["new_volunteers", "New volunteers", "/admin/inbox?tab=volunteers"],
  ["unread_messages", "Unread messages", "/admin/inbox?tab=messages"],
  ["subscribers", "Newsletter subscribers", "/admin/inbox?tab=subscribers"],
];

export default function Dashboard() {
  const { admin } = useAuth();
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api("/admin/summary").then(setSummary).catch(() => setSummary(null));
  }, []);

  return (
    <>
      <h1 className="text-2xl font-bold">Welcome, {admin.name}</h1>

      <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {counters.map(([key, label, to]) => {
          const value = summary?.[key];
          const needsAction = key !== "subscribers" && value > 0;
          return (
            <li key={key}>
              <Link
                to={to}
                className={`block h-full rounded-2xl bg-white p-5 shadow-sm hover:shadow ${needsAction ? "border-l-4 border-brand-gold" : ""}`}
              >
                <p className="text-3xl font-bold tabular-nums">{value ?? "–"}</p>
                <p className="mt-1 text-sm text-neutral-600">{label}</p>
              </Link>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-10 text-lg font-semibold">Manage the website</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {manage.map(([to, title, text]) => (
          <li key={to}>
            <Link to={to} className="block h-full rounded-2xl bg-white p-5 shadow-sm hover:shadow">
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-neutral-600">{text}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
