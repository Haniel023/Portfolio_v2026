import type { ProfileData } from "@/lib/content";
import CrayonText from "./CrayonText";

export default function Contact({ profile }: { profile: ProfileData }) {
  const links = [
    { label: "GitHub", href: profile.github },
    { label: "LinkedIn", href: profile.linkedin },
  ].filter((l) => l.href);

  return (
    <section id="contact" className="spread rail-left">
      <CrayonText
        parts={[{ text: "Let’s build something" }, { text: "together.", mark: "var(--sage)" }]}
      />
      <div className="contact-grid">
        <p className="contact-text">
          Whether it&apos;s a job opportunity, a project, or just a hello, my inbox is always open.
        </p>
        <div>
          <a href={`mailto:${profile.email}`} className="contact-email">
            {profile.email}
          </a>
          <ul className="contact-links">
            {links.map(({ label, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              </li>
            ))}
            <li>{profile.location}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
