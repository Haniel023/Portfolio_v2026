"use client";

import { useEffect, useRef, useState } from "react";
import Crayon from "./Crayon";

const COLORS = ["var(--clay)", "var(--sand)", "var(--crayon-yellow)", "var(--fern)", "var(--sage)"];
const N = COLORS.length;

interface Geometry {
  width: number;
  height: number;
  stripe: number;
  /** From the nav down to the margin */
  starts: string[];
  /** Down the margins and across between sections */
  tracks: string[];
  /** From the margin out to the letters at the end */
  ends: string[];
  endTop: number;
  endBottom: number;
  /** Maps a page position to how much of the track should be drawn by then */
  knots: { y: number; length: number }[];
}

/** A hand-drawn straight line: on course overall, never quite straight. */
function drift(axis: "x" | "y", fixed: number, from: number, to: number, size: number, seed: number) {
  const count = Math.max(1, Math.round(Math.abs(to - from) / 110));
  const point = (along: number, off: number) =>
    axis === "y" ? `${(fixed + off).toFixed(1)} ${along.toFixed(1)}` : `${along.toFixed(1)} ${(fixed + off).toFixed(1)}`;
  const at = (i: number) => from + ((to - from) * i) / count;
  const off = (i: number) => (i === 0 || i === count ? 0 : ((((i + seed * 3) * 37) % 13) / 6 - 1) * size);
  let d = "";
  for (let i = 1; i < count; i++) {
    d += `Q${point(at(i), off(i))} ${point((at(i) + at(i + 1)) / 2, (off(i) + off(i + 1)) / 2)}`;
  }
  return `${d}L${point(to, 0)}`;
}

function measure(wrap: HTMLElement, probe: HTMLElement): Geometry {
  const box = wrap.getBoundingClientRect();
  const W = box.width;
  const w = probe.offsetWidth / N;
  const gutter = probe.offsetHeight;
  const bounds = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { top: r.top - box.top, bottom: r.bottom - box.top };
  };
  const start = bounds(wrap.querySelector("[data-funnel]")!);
  const end = bounds(wrap.querySelector("[data-flare]")!);
  const crossings = [...wrap.querySelectorAll("[data-cross]")].map((el) => {
    const b = bounds(el);
    return (b.top + b.bottom) / 2;
  });

  const left = gutter;
  const right = W - gutter - N * w;
  const r = w * 1.2;
  const sway = w * 0.16;
  const centre = (rail: number, k: number) => rail + k * w + w / 2;
  const cell = (k: number) => ((k + 0.5) * W) / N;

  const tracks = COLORS.map((_, k) => {
    let y0 = start.bottom;
    let d = `M${centre(left, k)} ${y0}`;
    crossings.forEach((mid, i) => {
      const goingRight = i % 2 === 0;
      const from = centre(goingRight ? left : right, k);
      const to = centre(goingRight ? right : left, k);
      // The line on the outside of a bend takes the larger radius, so all five stay parallel.
      const outer = r + (goingRight ? N - 1 - k : k) * w + w / 2;
      const inner = r + (goingRight ? k : N - 1 - k) * w + w / 2;
      const y = mid + ((goingRight ? N - 1 - k : k) - (N - 1) / 2) * w;
      const dir = goingRight ? 1 : -1;
      d +=
        drift("y", from, y0, y - outer, sway, k + i) +
        `A${outer} ${outer} 0 0 ${goingRight ? 0 : 1} ${from + dir * outer} ${y}` +
        drift("x", y, from + dir * outer, to - dir * inner, sway, k + i + 5) +
        `A${inner} ${inner} 0 0 ${goingRight ? 1 : 0} ${to} ${y + inner}`;
      y0 = y + inner;
    });
    return d + drift("y", centre(left, k), y0, end.top, sway, k + 9);
  });

  // Crossings cover a lot of distance in little scroll, so spread each over a taller window.
  const spread = Math.min(N * w * 1.6, 220);
  const knots = [{ y: start.bottom, length: 0 }];
  let length = 0;
  let y = start.bottom;
  crossings.forEach((mid) => {
    length += mid - spread - y;
    knots.push({ y: mid - spread, length });
    length += right - left + spread * 2;
    knots.push({ y: mid + spread, length });
    y = mid + spread;
  });
  length += end.top - y;
  knots.push({ y: end.top, length });

  const swoop = (x0: number, y0: number, x1: number, y1: number) => {
    const m = (y0 + y1) / 2;
    return `M${x0} ${y0}C${x0} ${m} ${x1} ${m} ${x1} ${y1}`;
  };

  return {
    width: W,
    height: box.height,
    stripe: w,
    starts: COLORS.map((_, k) => swoop(cell(k), -w, centre(left, k), start.bottom)),
    tracks,
    ends: COLORS.map((_, k) => swoop(centre(left, k), end.top, cell(k), end.bottom)),
    endTop: end.top,
    endBottom: end.bottom,
    knots,
  };
}

/**
 * Five crayon lines, one per section, that leave the nav, switch sides between
 * sections and end at the letters in the footer. Drawn in step with scrolling.
 */
export default function Ribbon({ children }: { children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const tracks = useRef<SVGGElement>(null);
  const ends = useRef<SVGGElement>(null);
  const crayons = useRef<(HTMLDivElement | null)[]>([]);
  const [geo, setGeo] = useState<Geometry | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const update = () => probe.current && setGeo(measure(el, probe.current));
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!geo) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const trackPaths = [...(tracks.current?.children ?? [])] as SVGPathElement[];
    const endPaths = [...(ends.current?.children ?? [])] as SVGPathElement[];
    const lengths = trackPaths.map((p) => p.getTotalLength());
    const endLengths = endPaths.map((p) => p.getTotalLength());
    let raf = 0;

    const draw = () => {
      raf = 0;
      const top = wrap.current?.getBoundingClientRect().top ?? 0;
      const tip = still ? Infinity : window.innerHeight * 0.72 - top;
      const { knots } = geo;
      const last = knots[knots.length - 1];
      let length = tip >= last.y ? last.length : 0;
      for (let i = 1; i < knots.length; i++) {
        const a = knots[i - 1];
        const b = knots[i];
        if (tip >= a.y && tip < b.y) {
          length = a.length + ((tip - a.y) / (b.y - a.y)) * (b.length - a.length);
          break;
        }
      }
      const along = length / last.length;
      const out = Math.max(0, Math.min(1, (tip - geo.endTop) / (geo.endBottom - geo.endTop)));
      tracks.current?.style.setProperty("stroke-dashoffset", String(1 - along));
      ends.current?.style.setProperty("stroke-dashoffset", String(1 - out));
      if (ends.current) ends.current.style.opacity = out > 0 ? "1" : "0";

      crayons.current.forEach((crayon, k) => {
        if (!crayon || !trackPaths[k]) return;
        const p =
          out > 0
            ? endPaths[k].getPointAtLength(endLengths[k] * out)
            : trackPaths[k].getPointAtLength(lengths[k] * along);
        crayon.style.opacity = along > 0 && out < 1 ? "1" : "0";
        crayon.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${12 + k * 3}deg)`;
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
    };
  }, [geo]);

  return (
    <div ref={wrap} className="ribbon">
      <div ref={probe} className="ribbon-probe" aria-hidden="true" />
      {geo && (
        <svg
          className="ribbon-svg"
          width={geo.width}
          height={geo.height}
          fill="none"
          strokeWidth={geo.stripe * 0.84}
          strokeLinecap="round"
          aria-hidden="true"
        >
          {geo.starts.map((d, k) => (
            <path key={k} d={d} stroke={COLORS[k]} />
          ))}
          <g ref={tracks} strokeDasharray="1 2" strokeDashoffset="1">
            {geo.tracks.map((d, k) => (
              <path key={k} d={d} stroke={COLORS[k]} pathLength={1} />
            ))}
          </g>
          <g ref={ends} strokeDasharray="1 2" strokeDashoffset="1">
            {geo.ends.map((d, k) => (
              <path key={k} d={d} stroke={COLORS[k]} pathLength={1} />
            ))}
          </g>
        </svg>
      )}
      <div className="grain" aria-hidden="true" />
      <div aria-hidden="true">
        {COLORS.map((color, k) => (
          <Crayon
            key={k}
            color={color}
            innerRef={(node) => {
              crayons.current[k] = node;
            }}
          />
        ))}
      </div>
      {children}
    </div>
  );
}
