import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FiChevronDown, FiHeart, FiMenu, FiX } from "react-icons/fi";
import { useSite } from "../../context/SiteContext";
import Button from "../ui/Button";
import Container from "../ui/Container";

const links = [
  { label: "Home", to: "/" },
  {
    label: "About Us",
    to: "/about",
    children: [
      { label: "Our Story", to: "/about" },
      { label: "Our Team", to: "/about#team" },
      { label: "Reports & Transparency", to: "/transparency" },
    ],
  },
  {
    label: "Projects",
    to: "/projects",
    children: [
      { label: "All projects", to: "/projects" },
      { label: "Completed", to: "/projects?status=completed" },
      { label: "Ongoing", to: "/projects?status=ongoing" },
    ],
  },
  { label: "News", to: "/news" },
  { label: "Events", to: "/events" },
  { label: "Gallery", to: "/gallery" },
  {
    label: "Contact Us",
    to: "/contact",
    children: [
      { label: "Contact", to: "/contact" },
      { label: "Become a Volunteer", to: "/volunteer" },
    ],
  },
];

const linkClass = ({ isActive }) =>
  `px-2 py-2 text-sm font-semibold hover:text-brand-gold ${isActive ? "text-brand-gold" : "text-black"}`;

export default function Navbar() {
  const { get } = useSite(); // inside the component
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-white text-black shadow">
      <Container className="flex items-center justify-between py-3">
        <Link to="/" onClick={close} aria-label={`${get("site.name")} home`}>
          <img src={get("site.logo")} alt={get("site.name")} className="h-10 w-auto" />
        </Link>

        {/* Desktop */}
        <nav aria-label="Main" className="hidden items-center gap-4 md:flex">
          {links.map((l) => (
            <div key={l.label} className="group relative">
              <NavLink to={l.to} end={l.to === "/"} className={linkClass}>
                {l.label}
                {l.children && <FiChevronDown aria-hidden="true" className="ml-1 inline" />}
              </NavLink>
              {l.children && (
                <ul className="absolute left-0 top-full hidden min-w-48 rounded-lg border border-brand-gold bg-white p-2 shadow-lg group-focus-within:block group-hover:block">
                  {l.children.map((c) => (
                    <li key={c.label}>
                      <Link to={c.to} className="block rounded px-3 py-2 text-sm hover:bg-brand-gold/20">
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button as={Link} to="/#donate" className="px-5 py-2 text-sm">
            Donate <FiHeart aria-hidden="true" className="ml-2" />
          </Button>
          <button
            type="button"
            className="p-2 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </Container>

      {/* Mobile */}
      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-neutral-200 md:hidden">
          <ul className="px-4 py-2">
            {links.map((l) => (
              <li key={l.label}>
                <NavLink
                  to={l.to}
                  end={l.to === "/"}
                  onClick={close}
                  className={(s) => `block ${linkClass(s)} py-3`}
                >
                  {l.label}
                </NavLink>
                {l.children && (
                  <ul className="mb-2 ml-4 border-l-2 border-brand-gold pl-3">
                    {l.children.map((c) => (
                      <li key={c.label}>
                        <Link to={c.to} onClick={close} className="block py-2 text-sm">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
