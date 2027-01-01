import Link from "next/link";
import type { ProfileData } from "@/lib/content";
import Drawing from "./Drawing";
import { EXTRAS, LETTERS, type Doodle } from "./doodles";
import JethDevLogo from "./JethDevLogo";

// Five letters for the five ribbon lines that land here, in the same order.
const HELLO: [string, string][] = [
  ["H", "var(--clay)"],
  ["E", "var(--sand)"],
  ["L", "var(--crayon-yellow)"],
  ["L", "var(--fern)"],
  ["O", "var(--sage)"],
];

export default function Footer({ profile }: { profile: ProfileData }) {
  return (
    <footer>
      <a href={`mailto:${profile.email}`} className="hello" aria-label="Say hello by email">
        {HELLO.map(([char, color], i) => {
          const strokes: Doodle = LETTERS[char].map((d) => ({ d, color, width: 21 }));
          return <Drawing key={i} strokes={strokes} viewBox="-12 -12 128 164" seconds={0.5 + i * 0.35} />;
        })}
        <span className="grain" />
      </a>
      <div className="colophon">
        <JethDevLogo size="sm" />
        <p>
          &copy; {new Date().getFullYear()} {profile.name}. All rights reserved.
        </p>
        <Link href="/human-side">My human side</Link>
        <a href="#top">Back to the top</a>
        <Drawing strokes={EXTRAS.me} className="colophon-me" />
      </div>
    </footer>
  );
}
