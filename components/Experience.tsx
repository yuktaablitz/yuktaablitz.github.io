"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import type { Company } from "@/content/types";
import { RichText } from "./RichText";

export function Experience({ companies }: { companies: Company[] }) {
  // The most recent role starts open so the section never looks empty.
  const [open, setOpen] = useState<string | null>(`${companies[0].name}-0`);
  const reduce = useReducedMotion();

  return (
    <div className="divide-y divide-line border-y border-line">
      {companies.map((c) => (
        <article key={c.name} className="grid gap-6 py-10 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12">
          <div>
            <h3 className="font-display text-3xl font-semibold tracking-tight text-ink">{c.name}</h3>
            <p className="mt-1 text-sm text-muted">{c.location}</p>
            {c.images.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-2">
                {c.images.map((img, i) => (
                  <div
                    key={img.src}
                    className={`relative overflow-hidden rounded-xl bg-surface ${i === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square"}`}
                  >
                    <Image src={img.src} alt={img.alt} fill sizes="(min-width: 768px) 30vw, 90vw" className="object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <ul className="space-y-3">
            {c.roles.map((r, i) => {
              const id = `${c.name}-${i}`;
              const isOpen = open === id;
              return (
                <li key={id} className="rounded-2xl border border-line bg-surface">
                  <h4>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${id}-body`}
                      onClick={() => setOpen(isOpen ? null : id)}
                      className="flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-left hover:bg-paper/60"
                    >
                      <span className="flex-1">
                        <span className="block text-lg font-semibold text-ink">{r.title}</span>
                        <span className="block text-sm text-muted">
                          {r.start} to {r.end}
                        </span>
                      </span>
                      <svg
                        aria-hidden
                        viewBox="0 0 20 20"
                        className={`h-5 w-5 shrink-0 text-cobalt transition-transform ${isOpen ? "rotate-45" : ""}`}
                      >
                        <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </button>
                  </h4>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`${id}-body`}
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5">
                          {r.summary && <p className="max-w-[68ch] leading-relaxed text-ink/90">{r.summary}</p>}
                          <ul className="mt-4 space-y-2.5">
                            {r.bullets.map((b, bi) => (
                              <motion.li
                                key={b}
                                initial={reduce ? false : { opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.12 + bi * 0.06, duration: 0.35 }}
                                className="flex max-w-[72ch] gap-3 leading-relaxed text-ink/85"
                              >
                                <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" />
                                <span>
                                  <RichText text={b} />
                                </span>
                              </motion.li>
                            ))}
                          </ul>
                          <p className="mt-5 text-sm text-muted">
                            <span className="font-medium text-ink">Worked with </span>
                            {r.tech.join(", ")}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </article>
      ))}
    </div>
  );
}
