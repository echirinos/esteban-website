import type { Metadata } from "next";
import Link from "next/link";
import { AskEstebanChat } from "../components/ask-esteban-chat";

export const metadata: Metadata = {
  title: "Ask AI",
  description:
    "Ask Esteban AI anything about his work at Stripe, Privy, Coinbase, True Rank (sold to CourtReserve), CourtYap, CourtLink, and Klear Sky Roofing.",
};

export default function AILabPage() {
  return (
    <div className="m3-ai-page">
      <header className="m3-ai-header">
        <h1>Ask the portfolio.</h1>
        <p>
          Get a fast, sourced answer about Esteban’s work at Stripe, Privy,
          Coinbase, his pickleball exit to CourtReserve, or his projects.
        </p>
      </header>

      <AskEstebanChat variant="lab" />

      <div className="m3-ai-footnote">
        <span>
          Answers stay grounded in Esteban’s public work history, projects, and
          credentials.
        </span>
        <div className="m3-ai-footnote-links">
          <Link href="/resume">Read résumé</Link>
          <Link href="/work">Work history</Link>
          <Link href="/goggles">3D Goggles</Link>
        </div>
      </div>
    </div>
  );
}
