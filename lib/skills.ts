import { experience } from "@/content/experience";
import { projects } from "@/content/projects";
import { chestXray, thesis } from "@/content/research";
import type { Award } from "@/content/types";

const all = [...projects, thesis.project, chestXray];

export type SkillUse =
  | { kind: "project"; slug: string; name: string; tech: string; caption: string; award?: Award }
  | { kind: "job"; name: string; role: string };

/** Where a skill shows up, found by matching against the tech names in content. */
export function usesOf(label: string, match?: string[]): SkillUse[] {
  const needles = (match ?? [label]).map((m) => m.toLowerCase());
  const hit = (s: string) => needles.some((n) => s.toLowerCase().includes(n));
  const out: SkillUse[] = [];
  for (const p of all) {
    const t = p.diagram.techs.find((t) => hit(t.name));
    if (t) out.push({ kind: "project", slug: p.slug, name: p.name, tech: t.name, caption: t.caption, award: p.award });
  }
  for (const c of experience) {
    const r = c.roles.find((r) => r.tech.some(hit));
    if (r) out.push({ kind: "job", name: c.name, role: r.title });
  }
  return out;
}
