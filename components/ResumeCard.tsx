"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Github, Linkedin, Mail, MapPin, Moon, Printer, Sun } from "lucide-react";
import type { PortfolioContent } from "@/lib/content";
import { ACCENTS } from "./doodles";

const LANGUAGES = ["English", "Filipino"];
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Paper by day, chalkboard by night. Always prints as paper. */
export default function ResumeCard({ content }: { content: PortfolioContent }) {
  const [isNight, setIsNight] = useState(false);
  const { profile, skills, experience, education } = content;

  const contacts = [
    { icon: Mail, text: profile.email, href: `mailto:${profile.email}` },
    { icon: MapPin, text: profile.location },
    { icon: Github, text: bare(profile.github), href: profile.github },
    { icon: Linkedin, text: bare(profile.linkedin), href: profile.linkedin },
  ].filter((c) => c.text);

  return (
    <div className="resume" data-night={isNight || undefined}>
      <div className="resume-tools">
        <Link href="/">
          <ArrowLeft aria-hidden="true" /> Portfolio
        </Link>
        <button type="button" onClick={() => setIsNight(!isNight)}>
          {isNight ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          {isNight ? "Day mode" : "Night mode"}
        </button>
        <button type="button" onClick={() => window.print()}>
          <Printer aria-hidden="true" /> Print / PDF
        </button>
      </div>

      <div className="resume-page">
        <aside>
          <figure>
            <Image src="/portrait.jpg" alt={profile.name} width={1086} height={1448} sizes="260px" priority />
            {isNight && <figcaption>Currently resting…</figcaption>}
          </figure>

          <h2>Contact</h2>
          <ul className="resume-contacts">
            {contacts.map(({ icon: Icon, text, href }) => (
              <li key={text}>
                <Icon aria-hidden="true" />
                {href ? <a href={href}>{text}</a> : text}
              </li>
            ))}
          </ul>

          <h2>Skills</h2>
          {skills.map((group) => (
            <div key={group.label} style={{ ["--c" as string]: ACCENTS[group.color] ?? ACCENTS.violet }}>
              <h3>{group.label}</h3>
              <ul className="resume-chips">
                {group.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          ))}

          <h2>Languages</h2>
          <ul className="resume-chips" style={{ ["--c" as string]: "var(--sand)" }}>
            {LANGUAGES.map((lang) => (
              <li key={lang}>{lang}</li>
            ))}
          </ul>
        </aside>

        <main>
          <h1>{profile.name}</h1>
          <p className="resume-title">{isNight ? "Off-duty, recharging for tomorrow" : profile.title}</p>
          {profile.availableForWork && <p className="resume-open">Open to opportunities</p>}

          <h2>Summary</h2>
          <p>{profile.bio}</p>

          <h2>Experience</h2>
          {experience.map((job) => (
            <section key={`${job.company}-${job.period}`}>
              <div className="resume-row">
                <h3>{job.role}</h3>
                <span>{job.period}</span>
              </div>
              <p className="resume-org">{job.company}</p>
              <p>{job.description}</p>
              <ul className="resume-list">
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </section>
          ))}

          <h2>Education</h2>
          {education.map((edu) => (
            <section key={edu.school}>
              <div className="resume-row">
                <h3>{edu.degree}</h3>
                <span>{edu.period}</span>
              </div>
              <p className="resume-org">{edu.school}</p>
            </section>
          ))}
        </main>
      </div>
      {isNight && <p className="resume-shh">Shh… I&apos;m off the clock right now.</p>}
    </div>
  );
}
