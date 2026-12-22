import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import { api } from "../lib/api";
import { usePageTitle } from "../hooks/usePageTitle";

export default function Unsubscribe() {
  usePageTitle("Unsubscribe");
  const { token } = useParams();
  const [state, setState] = useState("idle"); // idle | sending | done | error
  const [message, setMessage] = useState("");

  async function confirm() {
    setState("sending");
    try {
      await api(`/unsubscribe/${encodeURIComponent(token)}`, { method: "POST" });
      setState("done");
    } catch (err) {
      setMessage(
        err.status === 404
          ? "This unsubscribe link is not valid."
          : err.status === 429
            ? "Too many attempts. Please wait a minute and try again."
            : "Something went wrong. Please try again."
      );
      setState("error");
    }
  }

  return (
    <Container className="max-w-xl py-24 text-center">
      {state === "done" ? (
        <>
          <h1 className="font-heading text-4xl text-brand-gold">You are unsubscribed</h1>
          <p className="mt-4 text-lg">You will no longer receive our newsletter.</p>
          <Button as={Link} to="/" className="mt-8">Back to the website</Button>
        </>
      ) : (
        <>
          <h1 className="font-heading text-4xl text-brand-gold">Unsubscribe</h1>
          <p className="mt-4 text-lg">Do you want to stop receiving our newsletter?</p>
          {state === "error" && <p role="alert" className="mt-4 text-red-400">{message}</p>}
          <Button onClick={confirm} disabled={state === "sending"} className="mt-8">
            {state === "sending" ? "Please wait…" : "Yes, unsubscribe me"}
          </Button>
          <p className="mt-6">
            <Link to="/" className="text-sm underline">No, keep me subscribed</Link>
          </p>
        </>
      )}
    </Container>
  );
}
