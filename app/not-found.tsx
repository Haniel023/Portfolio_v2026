import Link from "next/link";
import CrayonText from "@/components/CrayonText";
import Drawing from "@/components/Drawing";
import { EXTRAS } from "@/components/doodles";
import "./(site)/doodle.css";

export default function NotFound() {
  return (
    <main className="mag lost">
      <Drawing strokes={EXTRAS.cat} className="lost-cat" />
      <CrayonText as="h1" parts={[{ text: "404", mark: "var(--crayon-yellow)" }]} />
      <h2>Page not found</h2>
      <p>The cat looked everywhere. This page doesn&apos;t exist.</p>
      <Link href="/" className="btn btn-ink">
        Go home
      </Link>
    </main>
  );
}
