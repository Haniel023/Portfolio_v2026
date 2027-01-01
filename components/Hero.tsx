"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { ProfileData } from "@/lib/content";
import Crayon from "./Crayon";
import { LETTERS, SLOTS } from "./doodles";

const PITCH = 112;

export default function Hero({ profile }: { profile: ProfileData }) {
  const root = useRef<HTMLDivElement>(null);
  const crayonA = useRef<HTMLDivElement>(null);
  const crayonB = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const name = profile.name.split(" ")[0].toUpperCase();

  const toggle = () => {
    pausedRef.current = !paused;
    setPaused(!paused);
  };

  useEffect(() => {
    const el = root.current;
    // With reduced motion the CSS shows the finished drawing and nothing moves.
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stopped = false;

    /** Calls `frame` with 0 to 1 over `ms`, standing still while paused or off screen. */
    const run = (ms: number, frame: (t: number) => void = () => {}) =>
      new Promise<void>((resolve) => {
        let spent = 0;
        let last = performance.now();
        const step = (now: number) => {
          if (stopped) return;
          const waiting = pausedRef.current || window.scrollY > window.innerHeight;
          // Capped, so a background tab doesn't jump ahead when it comes back.
          if (!waiting) spent += Math.min(50, now - last);
          last = now;
          const t = Math.min(1, spent / ms);
          if (!waiting) frame(t);
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });

    const at = new Map<HTMLElement, { x: number; y: number }>();
    const place = (crayon: HTMLElement, x: number, y: number, tilt = 0) => {
      at.set(crayon, { x, y });
      crayon.style.transform = `translate(${x}px, ${y}px) rotate(${32 + tilt}deg)`;
    };
    /** A point on a path, in pixels from the corner of the cover */
    const locate = (path: SVGPathElement, length: number) => {
      const p = path.getPointAtLength(length);
      const m = path.getScreenCTM();
      const box = el.getBoundingClientRect();
      if (!m) return { x: 0, y: 0 };
      return { x: m.a * p.x + m.c * p.y + m.e - box.left, y: m.b * p.x + m.d * p.y + m.f - box.top };
    };

    const draw = async (crayon: HTMLElement, path: SVGPathElement, pace: number) => {
      const length = path.getTotalLength();
      const from = at.get(crayon) ?? { x: el.clientWidth / 2, y: el.clientHeight };
      const to = locate(path, 0);
      const far = Math.hypot(to.x - from.x, to.y - from.y);
      crayon.style.color = path.getAttribute("stroke") ?? "";
      crayon.style.opacity = "1";
      if (far > 4) {
        await run(Math.min(650, 70 + far * 0.9), (t) => {
          const e = t * t * (3 - 2 * t);
          const lift = Math.sin(t * Math.PI) * Math.min(40, far * 0.15);
          place(crayon, from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e - lift);
        });
      }
      path.style.strokeDasharray = `${length} ${length + 20}`;
      path.style.strokeDashoffset = String(length);
      path.style.opacity = "1";
      await run(Math.max(70, Math.min(1500, length * pace)), (t) => {
        path.style.strokeDashoffset = String(length * (1 - t));
        const p = locate(path, length * t);
        place(crayon, p.x, p.y, Math.sin(t * length * 0.03) * 4);
      });
      path.style.strokeDasharray = "none";
    };

    const pathsIn = (node: Element) => [...node.querySelectorAll<SVGPathElement>("path")];
    const reset = (node: Element) =>
      pathsIn(node).forEach((p) => {
        p.style.opacity = "0";
      });
    const sketch = async (crayon: HTMLElement, node: Element, pace: number) => {
      for (const path of pathsIn(node)) await draw(crayon, path, pace);
    };
    const putDown = async (crayon: HTMLElement) => {
      const from = at.get(crayon);
      if (!from) return;
      await run(500, (t) => {
        crayon.style.opacity = String(1 - t);
        place(crayon, from.x + t * 30, from.y + t * 40);
      });
      at.delete(crayon);
    };

    const perform = async () => {
      const a = crayonA.current!;
      const b = crayonB.current!;
      el.querySelectorAll("[data-draw]").forEach(reset);
      await document.fonts.ready;

      // Small screens hide some slots
      const slots = [...el.querySelectorAll<HTMLElement>("[data-slot]")].filter((s) => s.offsetWidth > 0);
      const showing = slots.map(() => 0);
      const queue = slots.map((_, i) => i);
      const art = (i: number) => slots[i].querySelectorAll("[data-draw]")[showing[i]];

      // Opening: one crayon writes the name while the other starts on the doodles.
      const helpOut = async (crayon: HTMLElement) => {
        for (let i = queue.shift(); i !== undefined; i = queue.shift()) await sketch(crayon, art(i), 1.15);
      };
      const writeName = async () => {
        await run(250);
        await sketch(a, el.querySelector("[data-name]")!, 2);
        await helpOut(a);
        await putDown(a);
      };
      const firstDoodles = async () => {
        await run(900);
        await helpOut(b);
        await putDown(b);
      };
      await Promise.all([writeName(), firstDoodles()]);

      // After that, one drawing at a time is rubbed out and replaced.
      for (let n = 0; !stopped; n = (n + 3) % slots.length) {
        await run(1800);
        const node = art(n) as SVGElement;
        await run(600, (t) => {
          node.style.opacity = String(1 - t);
        });
        reset(node);
        node.style.opacity = "1";
        showing[n] = 1 - showing[n];
        await sketch(n % 2 ? b : a, art(n), 2.4);
        await putDown(n % 2 ? b : a);
      }
    };
    perform();

    return () => {
      stopped = true;
    };
  }, [name]);

  return (
    <header className="cover doodle-cover" ref={root}>
      <h1 className="sr-only">
        {profile.name}, {profile.title}
      </h1>

      <div aria-hidden="true">
        {SLOTS.map((slot) => (
          <div key={slot.id} data-slot className={`doodle doodle-${slot.id}`}>
            {slot.doodles.map((doodle, i) => (
              <svg key={i} data-draw viewBox="-10 -12 220 220" className={i ? "is-alternate" : undefined}>
                {doodle.map((s, j) => (
                  <path key={j} d={s.d} stroke={s.color} strokeWidth={s.width} />
                ))}
              </svg>
            ))}
          </div>
        ))}
      </div>

      <div className="doodle-title">
        <p className="doodle-hi" aria-hidden="true">
          Hi! I&apos;m
        </p>
        <svg
          data-draw
          data-name
          className="doodle-name"
          viewBox={`-6 -14 ${name.length * PITCH + 4} 172`}
          aria-hidden="true"
        >
          {name.split("").map((char, i) => (
            <g key={i} transform={`translate(${i * PITCH} ${[2, -5, 4, -2, 5, -4][i % 6]}) rotate(${[-3, 2, -1, 3, -2, 2][i % 6]} 50 70)`}>
              {(LETTERS[char] ?? []).map((d, j) => (
                <path key={j} d={d} stroke="var(--ink)" strokeWidth="20" />
              ))}
            </g>
          ))}
        </svg>
      </div>

      {/* Specks of paper showing through the wax */}
      <div className="grain" aria-hidden="true" />

      <div className="doodle-words">
        <p className="doodle-role" aria-hidden="true">
          {profile.title}
        </p>
        <a href="#projects" className="doodle-link">
          come see what I made
          <svg viewBox="0 0 60 50" aria-hidden="true">
            <path d="M6 8C30 2 46 14 40 40M26 30L40 43L52 27" />
          </svg>
        </a>
      </div>

      <div aria-hidden="true">
        <Crayon innerRef={crayonA} />
        <Crayon innerRef={crayonB} />
      </div>

      <button
        type="button"
        className="doodle-pause"
        onClick={toggle}
        aria-label={paused ? "Keep drawing" : "Stop drawing"}
      >
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </button>
    </header>
  );
}
