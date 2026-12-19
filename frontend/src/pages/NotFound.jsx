import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import { usePageTitle } from "../hooks/usePageTitle";

export default function NotFound() {
  usePageTitle("Page not found");
  return (
    <Container className="py-24 text-center">
      <h1 className="font-heading text-6xl text-brand-gold">404</h1>
      <p className="mt-4 text-lg">We couldn't find that page.</p>
      <Button as={Link} to="/" className="mt-8">Back to home</Button>
    </Container>
  );
}
