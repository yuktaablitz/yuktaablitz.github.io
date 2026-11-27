"use client";

import { motion, useReducedMotion } from "motion/react";
import type { Award as AwardT } from "@/content/types";

/** Trophy (placed, finalist, defended) or flag (hackathon build). Decorative; the label carries the meaning. */
export function AwardIcon({ icon, size = 18, shine = false }: { icon: AwardT["icon"]; size?: number; shine?: boolean }) {
  const reduce = useReducedMotion();
  if (icon === "flag") {
    return (
      <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" className="shrink-0">
        <path d="M5 21V4" stroke="var(--color-ink)" strokeWidth="2" strokeLinecap="round" />
        <path d="M5 4h11l-2 4 2 4H5z" fill="var(--color-cobalt-mid)" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <motion.svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="shrink-0 overflow-visible"
      whileHover={reduce ? undefined : { rotate: [0, -12, 10, -6, 0], transition: { duration: 0.6 } }}
    >
      <defs>
        <linearGradient id="cup" x1="0" x2="1">
          <stop offset="0" stopColor="#ffd25e" />
          <stop offset="0.55" stopColor="var(--color-gold)" />
          <stop offset="1" stopColor="#c98200" />
        </linearGradient>
      </defs>
      <path d="M7 4h10v4a5 5 0 0 1-10 0z" fill="url(#cup)" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M7 6H4.5a2.5 2.5 0 0 0 3 3M17 6h2.5a2.5 2.5 0 0 1-3 3" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 13v4M8.5 20h7M9.5 17h5v3h-5z" fill="url(#cup)" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
      {shine && !reduce && (
        <motion.path
          d="M9.5 5.5v2.5"
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinecap="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.4 }}
        />
      )}
    </motion.svg>
  );
}

export function AwardBadge({ award }: { award: AwardT }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium ${
        award.icon === "trophy" ? "border-gold/60 bg-gold/15 text-ink" : "border-line bg-surface text-ink"
      }`}
    >
      <AwardIcon icon={award.icon} size={18} shine={award.icon === "trophy"} />
      {award.label}
    </span>
  );
}
