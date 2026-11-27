"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Project } from "@/content/types";
import { SELECT_PROJECT, type SelectDetail } from "@/lib/events";
import { Diagram } from "./Diagram";
import { AwardBadge } from "./Award";
import { CountUp } from "./Motion";
import { TechBadges } from "./TechBadges";

type Props = {
  project: Project;
  initialTech?: string;
  /** Respond to "open this project" events from other sections. */
  listen?: boolean;
  /** Hide the title when the surrounding section already names the project. */
  hideTitle?: boolean;
};

export function ProjectPanel({ project, initialTech, listen = false, hideTitle = false }: Props) {
  const { diagram } = project;
  const [tech, setTech] = useState<string | null>(initialTech ?? null);
  const [tab, setTab] = useState<"flow" | "video">("flow");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!listen) return;
    const onSelect = (e: Event) => {
      const d = (e as CustomEvent<SelectDetail>).detail;
      if (d.slug !== project.slug) return;
      setTech(d.tech ?? null);
      setTab("flow");
      root.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener(SELECT_PROJECT, onSelect);
    return () => window.removeEventListener(SELECT_PROJECT, onSelect);
  }, [listen, project.slug]);

  const use = diagram.techs.find((t) => t.name === tech);
  const path = use?.path ?? diagram.flow;
  const caption = use?.caption ?? diagram.flowCaption;
  const names = useMemo(() => new Map(diagram.nodes.map((n) => [n.id, n.label])), [diagram]);
  const route = path.map((id) => names.get(id)).filter(Boolean);
  // Collapse back-and-forth hops (A, B, A) into readable text without repeating neighbours.
  const routeText = route.filter((n, i) => n !== route[i - 1]).join(" → ");

  return (
    <div ref={root} className="grid scroll-mt-24 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      <div>
        {project.award && (
          <div className="mb-3">
            <AwardBadge award={project.award} />
          </div>
        )}
        <p className="text-sm text-muted">{project.context}</p>
        {!hideTitle && (
          <h3 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-ink md:text-4xl">
            {project.name}
          </h3>
        )}
        <div className="mt-3">
          <TechBadges names={diagram.techs.map((t) => t.name).slice(0, 6)} />
        </div>
        <p className="mt-3 max-w-[60ch] text-[1.0625rem] leading-relaxed text-ink/90">{project.tagline}</p>
        {project.myPart && <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted">{project.myPart}</p>}

        {project.metrics.length > 0 && (
          <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-line py-4">
            {project.metrics.map((m) => (
              <div key={m.label}>
                <dt className="sr-only">{m.label}</dt>
                <dd className="whitespace-nowrap font-display text-lg font-semibold tracking-tight text-ink md:text-2xl">
                  <CountUp value={m.value} />
                </dd>
                <dd className="mt-1 text-xs leading-snug text-muted">{m.label}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
          {project.repo && (
            <a className="link" href={project.repo} target="_blank" rel="noreferrer">
              Code on GitHub
            </a>
          )}
          {project.linkedinPost && (
            <a className="link" href={project.linkedinPost} target="_blank" rel="noreferrer">
              Photos and write-up on LinkedIn
            </a>
          )}
          {project.demo && (
            <a className="link" href={project.demo} target="_blank" rel="noreferrer">
              Open the live app
            </a>
          )}
        </div>

        <h4 className="mt-6 text-sm font-semibold text-ink" id={`${project.slug}-tech`}>
          Pick a technology to see where it runs
        </h4>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-labelledby={`${project.slug}-tech`}>
          <Chip on={tech === null} onClick={() => setTech(null)}>
            Whole flow
          </Chip>
          {diagram.techs.map((t) => (
            <Chip key={t.name} on={tech === t.name} onClick={() => { setTech(t.name); setTab("flow"); }}>
              {t.name}
            </Chip>
          ))}
        </div>

      </div>

      <div className="rounded-2xl border border-line bg-surface p-3 md:p-4">
        {(project.video || project.youtube) && (
          <div className="mb-3 flex gap-1 rounded-full bg-paper p-1 text-sm" role="tablist" aria-label="View">
            <TabBtn on={tab === "flow"} onClick={() => setTab("flow")}>How it works</TabBtn>
            <TabBtn on={tab === "video"} onClick={() => setTab("video")}>
              <span className="inline-flex items-center gap-1.5">
                <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-saffron"><path d="M4 2.5v11l9-5.5z" /></svg>
                Watch the demo
              </span>
            </TabBtn>
          </div>
        )}
        {tab === "video" && project.youtube ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-ink">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${project.youtube}?rel=0`}
              title={`${project.name} demo video`}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        ) : tab === "video" && project.video ? (
          <video src={project.video} controls playsInline className="aspect-video w-full rounded-xl bg-ink" />
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl bg-paper">
              <div className="min-w-[560px]">
              <Diagram
                diagram={diagram}
                path={path}
                also={use?.also}
                label={`Architecture of ${project.name}${use ? `, showing ${use.name}` : ""}`}
              />
              </div>
            </div>
            <div className="px-1 pb-1 pt-4" aria-live="polite">
              <p className="text-sm font-semibold text-ink">{use ? use.name : "End to end"}</p>
              <p className="mt-1 max-w-[70ch] text-[0.95rem] leading-relaxed text-ink/90">{caption}</p>
              <p className="mt-2 text-xs text-muted">{routeText}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
        on
          ? "border-cobalt bg-cobalt text-white"
          : "border-line bg-surface text-ink hover:border-cobalt hover:text-cobalt"
      }`}
    >
      {children}
    </button>
  );
}

function TabBtn({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={onClick}
      className={`flex-1 rounded-full px-3 py-1.5 font-medium ${on ? "bg-surface text-ink shadow-sm" : "text-muted"}`}
    >
      {children}
    </button>
  );
}
