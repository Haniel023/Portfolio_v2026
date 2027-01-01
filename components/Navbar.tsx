"use client";

import { useEffect, useRef, useState } from "react";
import type { ProfileData } from "@/lib/content";
import { cn } from "@/lib/utils";
import JethDevLogo from "./JethDevLogo";

const LINKS = [
  { id: "about", label: "About", color: "var(--clay)" },
  { id: "projects", label: "Projects", color: "var(--sand)" },
  { id: "experience", label: "Experience", color: "var(--crayon-yellow)" },
  { id: "skills", label: "Skills", color: "var(--fern)" },
  { id: "contact", label: "Contact", color: "var(--sage)" },
];

export default function Navbar({ profile }: { profile: ProfileData }) {
  const nav = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const sync = () => {
      const el = nav.current;
      if (!el) return;
      setStuck(el.getBoundingClientRect().top <= 1);
      const line = window.innerHeight * 0.45;
      let current = "";
      for (const { id } of LINKS) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return (
    <nav ref={nav} className={cn("nav", stuck && "is-stuck")} aria-label="Sections">
      <a href="#top" className="nav-side nav-logo" aria-label="Back to the cover" tabIndex={stuck ? 0 : -1}>
        <JethDevLogo size="sm" />
      </a>
      <ul className="nav-links">
        {LINKS.map(({ id, label, color }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={cn("nav-link", stuck && active === id && "is-active")}
              aria-current={stuck && active === id ? "true" : undefined}
              style={{ ["--c" as string]: color }}
            >
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ul>
      <a href={`mailto:${profile.email}`} className="nav-side nav-hire" tabIndex={stuck ? 0 : -1}>
        <span>Hire me</span>
      </a>
    </nav>
  );
}
