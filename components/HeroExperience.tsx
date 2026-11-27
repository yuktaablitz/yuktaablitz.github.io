"use client";

import { motion, useReducedMotion } from "motion/react";
import { experience } from "@/content/experience";
import { openCompany } from "@/lib/events";
import { CompanyMark } from "./CompanyMark";

/** Experience at a glance, inside the first screen: newest first, each card opens the full role. */
export function HeroExperience() {
  const reduce = useReducedMotion();
  return (
    <div className="relative">
      <p className="mb-3 text-sm font-semibold text-ink">Where I've worked</p>
      <ol className="relative grid gap-3 md:grid-cols-3">
        {/* The line that joins the cards draws itself in after the hero lands. */}
        <motion.span
          aria-hidden
          className="absolute left-6 right-6 top-1/2 hidden h-[2px] origin-left bg-line md:block"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
        />
        {experience.map((c, i) => {
          const r = c.roles[0];
          return (
            <motion.li
              key={c.name}
              className="relative"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.8 + i * 0.12 }}
            >
              <motion.button
                type="button"
                onClick={() => openCompany(c.name)}
                whileHover={reduce ? undefined : { y: -4 }}
                className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left transition-colors hover:border-cobalt"
              >
                <CompanyMark mark={c.mark} color={c.color} size={44} delay={0.9 + i * 0.12} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ink">{c.name}</span>
                  <span className="block truncate text-sm text-ink/80">{r.title}</span>
                  <span className="block text-xs text-muted">
                    {r.start} to {r.end}
                  </span>
                </span>
              </motion.button>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
