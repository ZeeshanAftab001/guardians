import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaWhatsapp, FaYoutube } from "react-icons/fa6";
import { useSite } from "../../context/SiteContext";
import { useSubmit } from "../../hooks/useSubmit";
import Button from "../ui/Button";
import Container from "../ui/Container";
import Field from "../ui/Field";
import FormStatus from "../ui/FormStatus";
import Honeypot from "../ui/Honeypot";

const linkClass = "underline-offset-4 hover:text-brand-gold hover:underline";

export default function Footer() {
  // Hooks must be called inside the component, never at the top of the file.
  const { get } = useSite();
  const [status, submit] = useSubmit("/subscribers", "Subscribed. Thank you!");

  const whatsapp = get("contact.whatsapp");
  const socials = [
    { label: "WhatsApp", href: whatsapp && `https://wa.me/${whatsapp}`, Icon: FaWhatsapp },
    { label: "Facebook", href: get("social.facebook"), Icon: FaFacebookF },
    { label: "Instagram", href: get("social.instagram"), Icon: FaInstagram },
    { label: "YouTube", href: get("social.youtube"), Icon: FaYoutube },
  ].filter((s) => s.href);

  const email = get("contact.email");
  const address = get("contact.address");

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const ok = await submit(Object.fromEntries(new FormData(form)));
    if (ok) form.reset();
  }

  return (
    <footer className="border-t border-brand-gold/40 bg-black pt-12">
      <Container className="grid gap-10 pb-10 md:grid-cols-4">
        <div>
          <img
            src={get("site.logo")}
            alt={get("site.name")}
            className="h-16 w-auto rounded bg-white p-2"
          />
          {address && <p className="mt-4 text-sm text-neutral-300">{address}</p>}
          {email && (
            <a href={`mailto:${email}`} className={`mt-1 block text-sm ${linkClass}`}>
              {email}
            </a>
          )}
        </div>

        <nav aria-label="Footer">
          <ul className="space-y-3">
            <li><Link className={linkClass} to="/">Home</Link></li>
            <li><Link className={linkClass} to="/about">About Us</Link></li>
            <li><Link className={linkClass} to="/gallery">Gallery</Link></li>
            <li><Link className={linkClass} to="/transparency">Reports &amp; Transparency</Link></li>
            <li><Link className={linkClass} to="/contact">Contact Us</Link></li>
          </ul>
        </nav>

        <div>
          <ul className="space-y-3">
            <li><Link className={linkClass} to="/volunteer">Become a Volunteer</Link></li>
            <li><Link className={linkClass} to="/about#team">Our Team</Link></li>
          </ul>

          {socials.length > 0 && (
            <>
              <p className="mt-6 font-semibold">Connect with us</p>
              <ul className="mt-3 flex gap-3">
                {socials.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid h-10 w-10 place-items-center rounded-lg bg-white text-black hover:bg-brand-gold"
                    >
                      <Icon aria-hidden="true" size={20} />
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <p className="font-semibold">Join the newsletter</p>
          <Field label="Email" type="email" name="email" placeholder="Enter your email" required />
          <Honeypot />
          <Button type="submit" className="w-full" disabled={status.state === "sending"}>
            Subscribe
          </Button>
          <div className="rounded bg-white px-2 empty:hidden">
            <FormStatus status={status} />
          </div>
        </form>
      </Container>

      <p className="border-t border-neutral-800 py-4 text-center text-xs text-neutral-400">
        © {new Date().getFullYear()} {get("site.name")}. All rights reserved.
      </p>
    </footer>
  );
}
