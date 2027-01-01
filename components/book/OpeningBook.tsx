"use client";

import { motion, useScroll, useTransform } from "framer-motion";

export const Cover = ({ children }: { children: React.ReactNode }) => (
  <header className="book-cover">
    <span className="cover-spine" aria-hidden="true" />
    {children}
  </header>
);

/**
 * The cover swings open on its left edge as you scroll, showing the first page.
 * Both are sticky while that happens. With reduced motion, the CSS turns this
 * off and the page simply follows the cover.
 */
export function OpeningBook({ cover, children }: { cover: React.ReactNode; children: React.ReactNode }) {
  const { scrollY } = useScroll();
  // The book is the first thing on the page; the turn takes 85% of a screen.
  // On the server y is 0 and there is no window to measure.
  const turned = useTransform(scrollY, (y) => (y <= 0 ? 0 : Math.min(1, y / (window.innerHeight * 0.85))));
  const rotateY = useTransform(turned, [0, 1], [0, -96]);
  const shade = useTransform(turned, [0, 1], [1, 0]);
  const visibility = useTransform(turned, (t) => (t >= 1 ? "hidden" : "visible"));

  return (
    <div className="opening">
      <div className="cover-stage">
        <motion.div className="cover-board" style={{ rotateY, visibility }}>
          {cover}
        </motion.div>
      </div>
      <div className="first-page">
        {children}
        <motion.div className="first-shade" style={{ opacity: shade }} />
      </div>
      <div id="hello" className="opening-room" />
    </div>
  );
}
