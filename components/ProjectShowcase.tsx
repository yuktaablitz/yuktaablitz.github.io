"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/types";
import { SELECT_PROJECT, type SelectDetail } from "@/lib/events";
import { ProjectPanel } from "./ProjectPanel";
import { AwardIcon } from "./Award";

export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const [sel, setSel] = useState({ slug: projects[0].slug, tech: undefined as string | undefined, n: 0 });
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onSelect = (e: Event) => {
      const d = (e as CustomEvent<SelectDetail>).detail;
      if (!projects.some((p) => p.slug === d.slug)) return;
      setSel((s) => ({ slug: d.slug, tech: d.tech, n: s.n + 1 }));
      root.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener(SELECT_PROJECT, onSelect);
    return () => window.removeEventListener(SELECT_PROJECT, onSelect);
  }, [projects]);

  const idx = projects.findIndex((p) => p.slug === sel.slug);
  const current = projects[idx];

  const onKey = (e: React.KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (idx + dir + projects.length) % projects.length;
    setSel((s) => ({ slug: projects[next].slug, tech: undefined, n: s.n + 1 }));
    tabs.current[next]?.focus();
  };

  return (
    <div ref={root} className="scroll-mt-24">
      <div
        role="tablist"
        aria-label="Projects"
        onKeyDown={onKey}
        className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:px-0"
      >
        {projects.map((p, i) => {
          const on = p.slug === sel.slug;
          return (
            <button
              key={p.slug}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`tab-${p.slug}`}
              aria-selected={on}
              aria-controls="project-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => setSel((s) => ({ slug: p.slug, tech: undefined, n: s.n + 1 }))}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-[0.95rem] font-medium transition-colors ${
                on ? "bg-ink text-paper" : "text-muted hover:bg-surface hover:text-ink"
              }`}
            >
              {p.award?.icon === "trophy" && <AwardIcon icon="trophy" size={16} />}
              {p.name}
              {p.award?.icon === "trophy" && <span className="sr-only"> ({p.award.label})</span>}
            </button>
          );
        })}
      </div>
      <div id="project-panel" role="tabpanel" aria-labelledby={`tab-${current.slug}`} className="mt-8">
        <ProjectPanel key={`${current.slug}-${sel.n}`} project={current} initialTech={sel.tech} />
      </div>
    </div>
  );
}
