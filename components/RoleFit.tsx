"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { projects } from "@/content/projects";
import { thesis } from "@/content/research";
import { facts, roles } from "@/content/roles";
import { profile } from "@/content/profile";
import { selectProject } from "@/lib/events";
import { AwardIcon } from "./Award";
import { CountUp } from "./Motion";

const all = [...projects, thesis.project];
export const PREFILL_CONTACT = "portfolio:prefill-contact";

/** "LLM / agents engineer" -> "an LLM / agents engineer"; "Backend / software engineer" -> "a backend / software engineer". */
function withArticle(label: string) {
  const acronym = /^[A-Z]{2,}/.test(label.split(" ")[0].replace(/\W/g, ""));
  const text = acronym ? label : label[0].toLowerCase() + label.slice(1);
  return `${/^[aeiou]/i.test(text) || /^(LLM|ML|AI)/.test(text) ? "an" : "a"} ${text}`;
}

export function RoleFit() {
  const [id, setId] = useState(roles[0].id);
  const reduce = useReducedMotion();
  const role = roles.find((r) => r.id === id)!;

  const writeToMe = () => {
    window.dispatchEvent(
      new CustomEvent(PREFILL_CONTACT, {
        detail: `Hi Yuktaa, I'm hiring ${withArticle(role.label)} and would like to talk.`,
      }),
    );
    document.getElementById("contact")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label} className="bg-surface p-5">
            <dt className="sr-only">{f.label}</dt>
            <dd className="font-display text-3xl font-semibold tracking-tight text-ink">
              <CountUp value={f.value} />
            </dd>
            <dd className="mt-1 text-sm leading-snug text-muted">{f.label}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-12 text-lg font-semibold text-ink" id="rolefit-q">
        Which role are you filling?
      </h3>
      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-labelledby="rolefit-q">
        {roles.map((r) => (
          <button
            key={r.id}
            type="button"
            role="radio"
            aria-checked={r.id === id}
            onClick={() => setId(r.id)}
            className={`rounded-full border px-4 py-2 text-[0.95rem] font-medium transition-colors ${
              r.id === id ? "border-cobalt bg-cobalt text-white" : "border-line bg-surface text-ink hover:border-cobalt hover:text-cobalt"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={role.id}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="mt-6 grid gap-6 rounded-3xl border border-line bg-surface p-6 md:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10"
        >
          <div>
            <p className="max-w-[48ch] text-xl leading-snug text-ink">{role.pitch}</p>
            <div className="mt-6 border-l-4 border-cobalt pl-4">
              <p className="text-sm font-semibold text-ink">{role.experience.company}</p>
              <p className="mt-1 leading-relaxed text-ink/85">{role.experience.line}</p>
              <a href="#experience" className="link mt-2 inline-block text-sm font-medium">
                Read the full role
              </a>
            </div>
            <p className="mt-6 text-sm font-semibold text-ink">Skills this role uses</p>
            <p className="mt-1.5 flex flex-wrap gap-1.5">
              {role.skills.map((s) => (
                <span key={s} className="rounded-md bg-cobalt-soft px-2 py-1 text-sm text-ink">
                  {s}
                </span>
              ))}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={writeToMe} className="rounded-lg bg-ink px-5 py-2.5 font-medium text-paper transition-colors hover:bg-cobalt">
                Message me about this role
              </button>
              {profile.links.resume && (
                <a href={profile.links.resume} download className="rounded-lg border border-ink px-5 py-2.5 font-medium text-ink transition-colors hover:bg-paper">
                  Download resume
                </a>
              )}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">Start with these projects</p>
            <ol className="mt-3 space-y-3">
              {role.projects.map((rp, i) => {
                const p = all.find((x) => x.slug === rp.slug)!;
                return (
                  <motion.li
                    key={rp.slug}
                    initial={reduce ? false : { opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.08 }}
                  >
                    <button
                      type="button"
                      onClick={() => selectProject(rp.slug)}
                      className="group flex w-full items-start gap-4 rounded-2xl border border-line bg-paper p-4 text-left transition-colors hover:border-cobalt"
                    >
                      <span className="font-display text-2xl font-semibold text-cobalt">{i + 1}</span>
                      <span className="flex-1">
                        <span className="flex items-center gap-1.5 font-semibold text-ink">
                          {p.award?.icon === "trophy" && <AwardIcon icon="trophy" size={16} />}
                          {p.name}
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-ink/85">{rp.why}</span>
                        <span className="mt-2 block text-sm font-medium text-cobalt group-hover:underline">See how it works</span>
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
