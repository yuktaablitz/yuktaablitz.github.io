"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

/** A signal line down the left edge; the dot travels with your scroll, like the packets in the diagrams. */
export function ScrollRail() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });
  const top = useTransform(reduce ? scrollYProgress : smooth, [0, 1], ["0%", "100%"]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-y-24 left-6 hidden w-3 xl:block">
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line" />
      <motion.div className="absolute left-1/2 top-0 w-[2px] -translate-x-1/2 bg-cobalt" style={{ height: top }} />
      <motion.div
        className="absolute left-0 h-3 w-3 -translate-y-1/2 rounded-full border-[1.5px] border-ink bg-saffron"
        style={{ top }}
      />
    </div>
  );
}
