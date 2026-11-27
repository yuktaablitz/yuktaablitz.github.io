"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { OPEN_COMPANY } from "@/lib/events";
import { CompanyMark } from "./CompanyMark";
import type { Company } from "@/content/types";
import { RichText } from "./RichText";

export function Experience({ companies }: { companies: Company[] }) {
  // The most recent role starts open so the section never looks empty.
  // Postman starts open: it's the strongest role, so the section never looks empty.
  const first = companies.find((c) => c.name.startsWith("Postman")) ?? companies[0];
  const [open, setOpen] = useState<string | null>(`${first.name}-0`);
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const items = useRef(new Map<string, HTMLElement>());
  // A progress line down the left edge fills as you scroll through the roles.
  const { scrollYProgress } = useScroll({ target: root, offset: ["start 80%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const onOpen = (e: Event) => {
      const name = (e as CustomEvent<string>).detail;
      setOpen(`${name}-0`);
      // Wait a frame so the opened role has rendered, then scroll the page to that company.
      requestAnimationFrame(() => {
        const el = items.current.get(name);
        if (!el) return;
        const y = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
      });
    };
    window.addEventListener(OPEN_COMPANY, onOpen);
    return () => window.removeEventListener(OPEN_COMPANY, onOpen);
  }, [reduce]);

  return (
    <div ref={root} className="relative pl-6 md:pl-10">
      <span aria-hidden className="absolute bottom-0 left-0 top-0 w-[3px] rounded-full bg-line" />
      <motion.span aria-hidden className="absolute left-0 top-0 w-[3px] origin-top rounded-full bg-cobalt" style={{ scaleY: reduce ? 1 : fill, height: "100%" }} />
      <div className="divide-y divide-line">
      {companies.map((c, ci) => (
        <article
          key={c.name}
          ref={(el) => {
            if (el) items.current.set(c.name, el);
          }}
          className="relative grid scroll-mt-24 gap-6 py-10 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12"
        >
          <span aria-hidden className="absolute -left-[1.85rem] top-12 h-4 w-4 rounded-full border-[3px] border-paper md:-left-[2.85rem]" style={{ background: c.color }} />
          <div className="flex items-start gap-4">
            <CompanyMark mark={c.mark} color={c.color} size={56} delay={ci * 0.1} />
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
          </div>

          <ul className="space-y-3">
            {c.roles.map((r, i) => {
              const id = `${c.name}-${i}`;
              const isOpen = open === id;
              return (
                <motion.li
                  key={id}
                  className="rounded-2xl border bg-surface transition-colors"
                  style={{ borderColor: isOpen ? c.color : "var(--color-line)" }}
                  whileHover={reduce ? undefined : { y: -3, boxShadow: "0 14px 30px -18px rgba(20,35,27,0.35)" }}
                >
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
                </motion.li>
              );
            })}
          </ul>
        </article>
      ))}
      </div>
    </div>
  );
}
