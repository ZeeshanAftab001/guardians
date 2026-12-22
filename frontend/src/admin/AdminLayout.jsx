import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

const nav = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/inbox", label: "Inbox" },
  { to: "/admin/newsletters", label: "Newsletter" },
  { to: "/admin/projects", label: "Projects" },
  { to: "/admin/posts", label: "News" },
  { to: "/admin/events", label: "Events" },
  { to: "/admin/documents", label: "Reports" },
  { to: "/admin/testimonials", label: "Testimonials" },
  { to: "/admin/banners", label: "Banners" },
  { to: "/admin/stats", label: "Impact stats" },
  { to: "/admin/videos", label: "Videos" },
  { to: "/admin/gallery", label: "Gallery" },
  { to: "/admin/team", label: "Team" },
  { to: "/admin/settings", label: "Settings" },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();

  return (
    <>
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <nav aria-label="Admin" className="flex flex-wrap gap-1">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? "bg-brand-gold text-black" : "hover:bg-neutral-100"}`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 text-sm">
            <Link to="/" target="_blank" rel="noopener" className="underline">View site</Link>
            <span className="text-neutral-500">{admin.email}</span>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border px-3 py-1.5 font-semibold hover:bg-neutral-100"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <Outlet />
      </main>
    </>
  );
}
