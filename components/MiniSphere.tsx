"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import type { SkillGroup } from "@/content/types";
import { layout, rotate } from "./SkillSphere";

const S = 132;
const R = 52;

/** A small, always-spinning copy of the skills globe. Clicking it jumps to the full map. */
export function MiniSphere({ groups, count }: { groups: SkillGroup[]; count: number }) {
  const reduce = useReducedMotion();
  const { nodes, edges } = useMemo(() => layout(groups), [groups]);
  const nodeEls = useRef<(SVGCircleElement | null)[]>([]);
  const edgeEls = useRef<(SVGLineElement | null)[]>([]);
  const hover = useRef(false);

  useEffect(() => {
    let ay = 0.4;
    let raf = 0;
    const idx = new Map(nodes.map((n, i) => [n.id, i]));
    const tick = () => {
      raf = requestAnimationFrame(tick);
      ay += reduce ? 0 : hover.current ? 0.02 : 0.006;
      const pts = nodes.map((n) => {
        const r = rotate(n.p, -0.35, ay);
        const s = 3.2 / (3.2 - r.z);
        return { x: S / 2 + r.x * R * s, y: S / 2 + r.y * R * s, z: r.z };
      });
      pts.forEach((p, i) => {
        const el = nodeEls.current[i];
        if (!el) return;
        el.setAttribute("cx", p.x.toFixed(1));
        el.setAttribute("cy", p.y.toFixed(1));
        el.style.opacity = String(0.3 + 0.7 * ((p.z + 1) / 2));
      });
      edges.forEach(([a, b], i) => {
        const el = edgeEls.current[i];
        const pa = pts[idx.get(a)!];
        const pb = pts[idx.get(b)!];
        if (!el) return;
        el.setAttribute("x1", pa.x.toFixed(1));
        el.setAttribute("y1", pa.y.toFixed(1));
        el.setAttribute("x2", pb.x.toFixed(1));
        el.setAttribute("y2", pb.y.toFixed(1));
      });
      if (reduce) cancelAnimationFrame(raf);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [nodes, edges, reduce]);

  return (
    <a
      href="#skills"
      onPointerEnter={() => (hover.current = true)}
      onPointerLeave={() => (hover.current = false)}
      className="group inline-flex items-center gap-3 rounded-full border border-line bg-surface py-1.5 pl-1.5 pr-5 transition-colors hover:border-cobalt"
    >
      <svg viewBox={`0 0 ${S} ${S}`} className="h-20 w-20 shrink-0 rounded-full bg-cobalt-soft" aria-hidden>
        {edges.map(([a, b], i) => (
          <line key={`${a}-${b}`} ref={(el) => { edgeEls.current[i] = el; }} stroke="var(--color-line)" strokeWidth={0.9} />
        ))}
        {nodes.map((n, i) => (
          <circle
            key={n.id}
            ref={(el) => { nodeEls.current[i] = el; }}
            r={n.kind === "me" ? 7 : n.kind === "group" ? 5 : 3}
            fill={n.kind === "skill" ? "#fff" : n.color}
            stroke={n.color}
            strokeWidth={n.kind === "skill" ? 1.8 : 0}
          />
        ))}
      </svg>
      <span className="text-left leading-tight">
        <span className="block font-medium text-ink group-hover:text-cobalt">Explore my skills map</span>
        <span className="block text-sm text-muted">{count} skills in {groups.length} areas</span>
      </span>
    </a>
  );
}
