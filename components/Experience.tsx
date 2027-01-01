"use client";

import { MotionConfig, motion } from "framer-motion";
import type { ExperienceEntry, EducationEntry } from "@/lib/content";
import CrayonText from "./CrayonText";
import Scribble from "./Scribble";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "May 2022" → 2022.33, "Present" → now. Null when it can't be read. */
function toYear(text: string, today: number): number | null {
  if (/present|now|current/i.test(text)) {
    const now = new Date(today);
    return now.getUTCFullYear() + now.getUTCMonth() / 12;
  }
  const match = text.match(/([a-z]{3})?[a-z]*\.?\s*(\d{4})/i);
  if (!match) return null;
  const month = MONTHS.indexOf((match[1] ?? "").toLowerCase());
  return Number(match[2]) + Math.max(0, month) / 12;
}

function toSpan(period: string, today: number) {
  const [from, to] = period.split(/\s*[–—-]\s*/);
  const start = toYear(from ?? "", today);
  const end = toYear(to ?? from ?? "", today);
  return start !== null && end !== null && end > start ? { start, end } : null;
}

interface ExperienceProps {
  experience: ExperienceEntry[];
  education: EducationEntry[];
  /** Passed in so the server and the browser draw the same timeline */
  now: number;
}

export default function Experience({ experience, education, now }: ExperienceProps) {
  const bars = [
    ...education.map((e) => ({ name: e.school, period: e.period, color: "var(--sage)" })),
    ...experience.map((e) => ({ name: e.company, period: e.period, color: "var(--clay)" })),
  ].flatMap((b) => {
    const span = toSpan(b.period, now);
    return span ? [{ ...b, ...span }] : [];
  });

  const first = Math.floor(Math.min(...bars.map((b) => b.start)));
  const last = Math.ceil(Math.max(...bars.map((b) => b.end)) + 0.01);
  const pct = (year: number) => ((year - first) / (last - first)) * 100;

  return (
    <MotionConfig reducedMotion="user">
    <section id="experience" className="spread rail-left">
      <CrayonText parts={[{ text: "Where I’ve" }, { text: "worked", mark: "var(--clay)" }]} />

      {bars.length > 0 && (
        <motion.div
          className="years"
          aria-hidden="true"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.6 }}
        >
          <div className="years-scale">
            {Array.from({ length: last - first }, (_, i) => (
              <span key={i} style={{ left: `${pct(first + i)}%` }}>
                {first + i}
              </span>
            ))}
          </div>
          {bars.map((b, i) => (
            <div key={b.name} className="years-row">
              <motion.div
                className="years-bar"
                style={{ left: `${pct(b.start)}%`, width: `${pct(b.end) - pct(b.start)}%` }}
                variants={{ hidden: { clipPath: "inset(-20% 100% -20% 0%)" }, show: { clipPath: "inset(-20% -2% -20% -2%)" } }}
                transition={{ duration: 1.1, delay: i * 0.7, ease: "linear" }}
              >
                <Scribble color={b.color} turns={Math.round((b.end - b.start) * 7)} />
              </motion.div>
            </div>
          ))}
          <div className="grain" />
        </motion.div>
      )}

      {experience.map((job) => (
        <article key={`${job.company}-${job.period}`} className="job">
          <header>
            <h3>{job.role}</h3>
            <p className="job-where">
              <strong>{job.company}</strong>
              <span>{job.period}</span>
            </p>
          </header>
          <div className="job-body">
            <p className="job-text">{job.description}</p>
            <ul className="job-list">
              {job.highlights.map((h, i) => (
                <motion.li
                  key={h}
                  initial={{ x: 60, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.6, delay: i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {h}
                </motion.li>
              ))}
            </ul>
          </div>
        </article>
      ))}

      {education.map((edu) => (
        <article key={edu.school} className="school">
          <h3>{edu.degree}</h3>
          <p className="job-where">
            <strong>{edu.school}</strong>
            <span>{edu.period}</span>
          </p>
        </article>
      ))}
    </section>
    </MotionConfig>
  );
}
