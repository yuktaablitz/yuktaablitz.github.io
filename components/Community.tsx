"use client";

import type { Hackathon, OpenSource } from "@/content/types";
import { selectProject } from "@/lib/events";
import { AwardIcon } from "./Award";
import { Reveal } from "./Motion";

export function Community({ hackathons, openSource }: { hackathons: Hackathon[]; openSource: OpenSource[] }) {
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
      <div>
        <h3 className="font-display text-2xl font-semibold text-ink">Hackathons</h3>
        <p className="mt-1 text-sm text-muted">Trophies mark a placing or a final.</p>
        <ol className="relative ml-4 mt-6 border-l-2 border-line pl-8">
          {hackathons.map((h) => (
            <li key={h.event} className="relative pb-8 last:pb-0">
              {h.won ? (
                <span className="absolute -left-[2.95rem] top-0 rounded-full bg-paper p-1">
                  <AwardIcon icon="trophy" size={24} shine />
                </span>
              ) : (
                <span aria-hidden className="absolute -left-[2.55rem] top-1.5 h-4 w-4 rounded-full border-2 border-ink bg-paper" />
              )}
              <Reveal>
              <p className="text-sm text-muted">{h.date}</p>
              <p className="mt-0.5 text-lg font-semibold text-ink">
                {h.event}
                <span className="font-normal text-ink/80">, {h.result}</span>
              </p>
              <p className="mt-1 max-w-[60ch] leading-relaxed text-ink/85">{h.note}</p>
              {h.projectSlug ? (
                <button type="button" className="link mt-2 text-sm font-medium" onClick={() => selectProject(h.projectSlug!)}>
                  See how {h.project} works
                </button>
              ) : null}
              {h.demoVideo && (
                <a className="link ml-4 mt-2 inline-block text-sm font-medium" href={h.demoVideo} target="_blank" rel="noreferrer">
                  Watch the demo
                </a>
              )}
              {h.linkedinPost && (
                <a className="link ml-4 mt-2 inline-block text-sm font-medium" href={h.linkedinPost} target="_blank" rel="noreferrer">
                  LinkedIn post
                </a>
              )}
              </Reveal>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <h3 className="font-display text-2xl font-semibold text-ink">Open source</h3>
        <ul className="mt-6 space-y-4">
          {openSource.map((o) => (
            <li key={o.repo} className="rounded-2xl border border-line bg-surface p-5">
              <a href={o.url} target="_blank" rel="noreferrer" className="link text-lg font-semibold">
                {o.repo}
              </a>
              <p className="mt-2 leading-relaxed text-ink/85">{o.what}</p>
              <p className={`mt-3 inline-flex items-center gap-2 text-sm ${o.merged ? "text-ink" : "text-muted"}`}>
                <span aria-hidden className={`h-2 w-2 rounded-full ${o.merged ? "bg-cobalt" : "bg-line"}`} />
                {o.status}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
