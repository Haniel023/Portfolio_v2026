import Image from "next/image";
import Link from "next/link";
import type { ProfileData } from "@/lib/content";
import CrayonText from "./CrayonText";
import Drawing from "./Drawing";
import { EXTRAS } from "./doodles";

export default function About({ profile }: { profile: ProfileData }) {
  const facts = [
    { label: "Based in", value: profile.location },
    { label: "Craft", value: profile.title },
    { label: "Fuel", value: "Lots of coffee" },
  ];

  return (
    <section id="about" className="spread rail-left">
      <CrayonText
        parts={[
          { text: "I build things that" },
          { text: "live", mark: "var(--clay)" },
          { text: "on the" },
          { text: "internet.", mark: "var(--fern)" },
        ]}
      />

      <div className="about-grid">
        <div className="portrait">
          <figure className="sheet tape">
            <Image
              src="/portrait.jpg"
              alt={`Portrait of ${profile.name}`}
              width={1086}
              height={1448}
              sizes="(max-width: 800px) 80vw, 30vw"
            />
            <figcaption>that&apos;s me!</figcaption>
          </figure>
          <Drawing strokes={EXTRAS.star} className="portrait-star" />
          <Drawing strokes={EXTRAS.coffee} className="portrait-coffee" />
        </div>

        <div>
          <p className="about-bio">{profile.bio}</p>
          <dl className="facts">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="about-human">
            <Link href="/human-side" className="btn btn-ink">
              Know my human side
            </Link>
            <Drawing strokes={EXTRAS.flower} />
          </div>
        </div>
      </div>
    </section>
  );
}
