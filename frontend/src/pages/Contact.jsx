import { SITE } from "../config/site";
import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import Field from "../components/ui/Field";
import FormStatus from "../components/ui/FormStatus";
import Honeypot from "../components/ui/Honeypot";
import SectionHeading from "../components/ui/SectionHeading";
import { useSubmit } from "../hooks/useSubmit";
import { usePageTitle } from "../hooks/usePageTitle";

export default function Contact() {
  usePageTitle("Contact Us");
  const [status, submit] = useSubmit("/contact", "Message sent. We will get back to you soon.");

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const ok = await submit(Object.fromEntries(new FormData(form)));
    if (ok) form.reset();
  }

  return (
    <Container className="pb-16">
      <SectionHeading>Contact Us</SectionHeading>
      <div className="grid gap-10 md:grid-cols-2">
        <ul className="space-y-4 text-lg">
          <li><span className="text-brand-gold">Email:</span> <a className="hover:underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
          <li><span className="text-brand-gold">Phone:</span> <a className="hover:underline" href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phone}</a></li>
          <li><span className="text-brand-gold">Address:</span> {SITE.address}</li>
        </ul>

        <form onSubmit={onSubmit} className="space-y-4 rounded-3xl bg-neutral-100 p-6 text-black">
          <Field label="Name" name="name" required />
          <Field label="Email" name="email" type="email" required />
          <Field label="Message" name="message" as="textarea" rows={5} required />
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
