"use client";

import { useInView } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import type { Doodle } from "./doodles";

interface DrawingProps {
  strokes: Doodle;
  viewBox?: string;
  className?: string;
  /** Seconds to draw the whole thing */
  seconds?: number;
}

/** Draws itself, stroke by stroke, the first time it scrolls into view. */
export default function Drawing({ strokes, viewBox = "-10 -12 220 220", className, seconds = 2.4 }: DrawingProps) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      className={cn("drawing", seen && "is-on", className)}
      style={{ ["--step" as string]: `${seconds / strokes.length}s` }}
      aria-hidden="true"
    >
      {strokes.map((s, i) => (
        <path
          key={i}
          d={s.d}
          stroke={s.color}
          strokeWidth={s.width}
          pathLength={1}
          style={{ ["--i" as string]: i }}
        />
      ))}
    </svg>
  );
}
