"use client";

import { useInView } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { LETTERS, advance, inset } from "./doodles";
import Scribble from "./Scribble";

export interface TextPart {
  text: string;
  /** Crayon colour shaded behind this part */
  mark?: string;
}

const HEIGHT = 176;
const DROP = [2, -4, 3, -2, 4, -3, 1];
const TILT = [-2, 1.5, -1, 2, -1.5, 1];

/** A heading written out in crayon capitals when it scrolls into view. */
export default function CrayonText({
  parts,
  as: Tag = "h2",
  className,
}: {
  parts: TextPart[];
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });

  const label = parts.map((p) => p.text).join(" ");
  const words = parts.flatMap((p) => p.text.toUpperCase().split(/\s+/).map((text) => ({ text, mark: p.mark })));
  // Studio content can hold characters the crayon alphabet doesn't have.
  const writable = words.every((w) => [...w.text].every((c) => LETTERS[c]));
  if (!writable) return <Tag className={cn("crayon-text is-plain", className)}>{label}</Tag>;

  const total = words.reduce((n, w) => n + [...w.text].reduce((m, c) => m + LETTERS[c].length, 0), 0);
  const step = Math.min(0.09, 2 / total);
  let stroke = 0;
  let letter = 0;

  return (
    <Tag
      ref={ref}
      className={cn("crayon-text", seen && "is-on", className)}
      style={{ ["--step" as string]: `${step}s`, ["--after" as string]: `${step * total}s` }}
    >
      <span className="sr-only">{label}</span>
      {words.map((word, w) => {
        let x = 0;
        const glyphs = [...word.text].map((char) => {
          const at = x + inset(char);
          x += advance(char);
          const n = letter++;
          return (
            <g key={n} transform={`translate(${at} ${DROP[n % 7]}) rotate(${TILT[n % 6]} 50 70)`}>
              {LETTERS[char].map((d, j) => (
                <path key={j} d={d} pathLength={1} style={{ ["--i" as string]: stroke++ }} />
              ))}
            </g>
          );
        });
        return (
          <span key={w} className="crayon-word" aria-hidden="true">
            {word.mark && <Scribble color={word.mark} turns={word.text.length * 4} />}
            <svg viewBox={`-6 -16 ${x + 8} ${HEIGHT}`} style={{ width: `${((x + 8) / HEIGHT).toFixed(3)}em` }}>
              {glyphs}
            </svg>
          </span>
        );
      })}
    </Tag>
  );
}
