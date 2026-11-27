"use client";

import { motion, useReducedMotion } from "motion/react";

// Lettermark badges for the tools a project used. These are stand-ins, not the companies' real logos.
const PALETTE = ["#1e7a4f", "#d9483b", "#2f8f8a", "#c38b1b", "#8a3b5c", "#26478d", "#e8552b"];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const initials = (name: string) => {
  const clean = name.replace(/\(.*?\)/g, "").trim();
  const words = clean.split(/[\s./-]+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : clean.slice(0, 2)).toUpperCase();
};

export function TechBadges({ names }: { names: string[] }) {
  const reduce = useReducedMotion();
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
      {names.map((n, i) => (
        <motion.li
          key={n}
          initial={reduce ? false : { opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 340, damping: 18, delay: 0.05 * i }}
          whileHover={reduce ? undefined : { y: -2 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface py-0.5 pl-0.5 pr-2.5 text-xs font-medium text-ink"
        >
          <span
            aria-hidden
            className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
            style={{ background: PALETTE[hash(n) % PALETTE.length] }}
          >
            {initials(n)}
          </span>
          {n}
        </motion.li>
      ))}
    </ul>
  );
}
