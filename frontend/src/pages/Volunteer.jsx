import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import Field from "../components/ui/Field";
import FormStatus from "../components/ui/FormStatus";
import Honeypot from "../components/ui/Honeypot";
import SectionHeading from "../components/ui/SectionHeading";
import { useSubmit } from "../hooks/useSubmit";
import { usePageTitle } from "../hooks/usePageTitle";

export default function Volunteer() {
  usePageTitle("Become a Volunteer");
  const [status, submit] = useSubmit("/volunteers", "Thank you for volunteering. We will contact you soon.");

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const ok = await submit(Object.fromEntries(new FormData(form)));
    if (ok) form.reset();
  }

  return (
    <Container className="max-w-2xl pb-16">
      <SectionHeading>Become a Volunteer</SectionHeading>
      <form onSubmit={onSubmit} className="space-y-4 rounded-3xl bg-neutral-100 p-6 text-black">
        <Field label="Full name" name="name" required />
        <Field label="Phone / WhatsApp" name="phone" required />
        <Field label="City" name="city" required />
        <Field label="Skills or how you'd like to help" name="skills" as="textarea" rows={3} />
        <Field label="Availability" name="availability" placeholder="e.g. weekends" />
        <Honeypot />
        <Button type="submit" className="w-full" disabled={status.state === "sending"}>
          {status.state === "sending" ? "Sending…" : "Join as a volunteer"}
        </Button>
        <FormStatus status={status} />
      </form>
    </Container>
  );
}
