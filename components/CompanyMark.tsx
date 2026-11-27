"use client";

import { motion, useReducedMotion } from "motion/react";

/** A lettermark tile in the company's colour (a stand-in, not the company's real logo). */
export function CompanyMark({ mark, color, size = 48, delay = 0 }: { mark: string; color: string; size?: number; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-xl font-display font-bold text-white shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)]"
      style={{ width: size, height: size, background: color, fontSize: mark.length > 2 ? size * 0.28 : size * 0.46 }}
      initial={reduce ? false : { scale: 0, rotate: -12 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 320, damping: 16, delay }}
      whileHover={reduce ? undefined : { rotate: [0, -8, 6, 0], transition: { duration: 0.45 } }}
    >
      {mark}
    </motion.span>
  );
}
