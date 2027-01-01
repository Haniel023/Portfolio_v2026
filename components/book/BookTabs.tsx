"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Index tabs sticking out of the book: down the right edge, or along the bottom on phones. */
export default function BookTabs({ tabs }: { tabs: { id: string; label: string }[] }) {
  const [active, setActive] = useState("");
  const ids = tabs.map((t) => t.id).join(" ");

  useEffect(() => {
    const sync = () => {
      let current = "";
      for (const id of ids.split(" ")) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.5) current = id;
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
  }, [ids]);

  return (
    <nav className="book-tabs" aria-label="Pages">
      {tabs.map((t) => (
        <a key={t.id} href={`#${t.id}`} aria-current={active === t.id ? "true" : undefined}>
          {t.label}
        </a>
      ))}
      <Link href="/work">My work</Link>
    </nav>
  );
}
