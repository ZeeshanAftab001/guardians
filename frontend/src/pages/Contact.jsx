import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import Field from "../components/ui/Field";
import FormStatus from "../components/ui/FormStatus";
import Honeypot from "../components/ui/Honeypot";
import SectionHeading from "../components/ui/SectionHeading";
import { useSite } from "../context/SiteContext";
import { useSubmit } from "../hooks/useSubmit";
import { usePageTitle } from "../hooks/usePageTitle";

export default function Contact() {
  usePageTitle("Contact Us");
  const { get } = useSite();
  const [status, submit] = useSubmit("/contact", "Message sent. We will get back to you soon.");

  const email = get("contact.email");
  const phone = get("contact.phone");
  const address = get("contact.address");
  const whatsapp = get("contact.whatsapp");
  const hasDetails = email || phone || address || whatsapp;

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const ok = await submit(Object.fromEntries(new FormData(form)));
    if (ok) form.reset();
  }

  return (
    <Container className="pb-16">
      <SectionHeading>Contact Us</SectionHeading>

      <div className={`grid gap-10 ${hasDetails ? "md:grid-cols-2" : "mx-auto max-w-xl"}`}>
        {hasDetails && (
          <ul className="space-y-4 text-lg">
            {email && (
              <li>
                <span className="text-brand-gold">Email:</span>{" "}
                <a className="hover:underline" href={`mailto:${email}`}>{email}</a>
              </li>
            )}
            {phone && (
              <li>
                <span className="text-brand-gold">Phone:</span>{" "}
                <a className="hover:underline" href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a>
              </li>
            )}
            {whatsapp && (
              <li>
                <span className="text-brand-gold">WhatsApp:</span>{" "}
                <a className="hover:underline" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
                  Chat with us
                </a>
              </li>
            )}
            {address && (
              <li>
                <span className="text-brand-gold">Address:</span> {address}
              </li>
            )}
          </ul>
        )}

        <form onSubmit={onSubmit} className="space-y-4 rounded-3xl bg-neutral-100 p-6 text-black">
          <Field label="Name" name="name" required maxLength={150} />
          <Field label="Email" name="email" type="email" required maxLength={190} />
          <Field label="Message" name="message" as="textarea" rows={5} required maxLength={3000} />
          <Honeypot />
          <Button type="submit" className="w-full" disabled={status.state === "sending"}>
            {status.state === "sending" ? "Sending…" : "Send message"}
          </Button>
          <FormStatus status={status} />
        </form>
      </div>
    </Container>
  );
}
