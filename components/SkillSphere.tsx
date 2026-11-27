"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SkillGroup } from "@/content/types";
import { selectProject } from "@/lib/events";
import { usesOf } from "@/lib/skills";
import { AwardIcon } from "./Award";

// Categorical colours for the five skill groups, tuned to sit on the paper background.
export const GROUP_COLORS = ["#1e7a4f", "#d9483b", "#2f8f8a", "#c38b1b", "#8a3b5c"];
const W = 820;
const H = 620;
const R = 235; // sphere radius in px
const F = 3.2; // perspective strength

type V3 = { x: number; y: number; z: number };
type Node =
  | { id: string; kind: "me"; label: string; p: V3; color: string }
  | { id: string; kind: "group"; label: string; p: V3; color: string; gi: number }
  | { id: string; kind: "skill"; label: string; p: V3; color: string; gi: number; si: number };

type Selection = { kind: "me" } | { kind: "group"; gi: number } | { kind: "skill"; gi: number; si: number } | null;

const norm = (v: V3) => {
  const l = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / l, y: v.y / l, z: v.z / l };
};
const cross = (a: V3, b: V3) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });

/** Hubs spread evenly on an inner sphere; each group's skills fan out in a cap around its hub. */
export function layout(groups: SkillGroup[]): { nodes: Node[]; edges: [string, string][] } {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const nodes: Node[] = [{ id: "me", kind: "me", label: "Yuktaa", p: { x: 0, y: 0, z: 0 }, color: "#14231b" }];
  const edges: [string, string][] = [];
  const n = groups.length;
  groups.forEach((g, gi) => {
    // Hubs ring the equator, alternating above and below it, so no two areas crowd each other.
    const ang = (gi / n) * Math.PI * 2;
    const dir = norm({ x: Math.cos(ang), y: gi % 2 ? 0.45 : -0.45, z: Math.sin(ang) });
    const color = GROUP_COLORS[gi % GROUP_COLORS.length];
    const hubId = `g${gi}`;
    nodes.push({ id: hubId, kind: "group", label: g.name, p: { x: dir.x * 0.6, y: dir.y * 0.6, z: dir.z * 0.6 }, color, gi });
    edges.push(["me", hubId]);
    // Local basis around the hub direction.
    const helper = Math.abs(dir.y) > 0.9 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
    const u = norm(cross(dir, helper));
    const v = cross(dir, u);
    const k = g.skills.length;
    const cap = 0.62;
    g.skills.forEach((s, si) => {
      const t = Math.acos(1 - ((si + 0.6) / k) * (1 - Math.cos(cap)));
      const ph = si * golden;
      const a = Math.sin(t) * Math.cos(ph);
      const b = Math.sin(t) * Math.sin(ph);
      const c = Math.cos(t);
      const p = norm({ x: dir.x * c + u.x * a + v.x * b, y: dir.y * c + u.y * a + v.y * b, z: dir.z * c + u.z * a + v.z * b });
      const id = `s${gi}-${si}`;
      nodes.push({ id, kind: "skill", label: s.label, p, color, gi, si });
      edges.push([hubId, id]);
    });
  });
  return { nodes, edges };
}

export function rotate(p: V3, ax: number, ay: number): V3 {
  const x1 = p.x * Math.cos(ay) + p.z * Math.sin(ay);
  const z1 = -p.x * Math.sin(ay) + p.z * Math.cos(ay);
  const y2 = p.y * Math.cos(ax) - z1 * Math.sin(ax);
  const z2 = p.y * Math.sin(ax) + z1 * Math.cos(ax);
  return { x: x1, y: y2, z: z2 };
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export function SkillSphere({ groups }: { groups: SkillGroup[] }) {
  const reduce = useReducedMotion();
  const { nodes, edges } = useMemo(() => layout(groups), [groups]);
  const [sel, setSel] = useState<Selection>(null);
  const [hover, setHover] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const nodeEls = useRef(new Map<string, SVGGElement>());
  const edgeEls = useRef<(SVGLineElement | null)[]>([]);
  const st = useRef({ ax: -0.35, ay: 0.4, tax: -0.35, tay: 0.4, zoom: 1, tzoom: 1, cx: W / 2, tcx: W / 2, vy: 0, vx: 0, drag: false, lastX: 0, lastY: 0, moved: 0, visible: true, aim: false });

  const selectedId = sel?.kind === "skill" ? `s${sel.gi}-${sel.si}` : sel?.kind === "group" ? `g${sel.gi}` : sel?.kind === "me" ? "me" : null;
  const selGroup = sel && sel.kind !== "me" ? sel.gi : null;

  // Turn the chosen node to face the viewer, zoom in and slide the globe left to make room for its card.
  const focus = useCallback(
    (s: Selection) => {
      setSel(s);
      const S = st.current;
      if (!s) {
        S.tzoom = 1;
        S.tcx = W / 2;
        S.aim = false;
        return;
      }
      const id = s.kind === "skill" ? `s${s.gi}-${s.si}` : s.kind === "group" ? `g${s.gi}` : "me";
      const n = nodes.find((n) => n.id === id)!;
      if (n.kind !== "me") {
        const ay = Math.atan2(-n.p.x, n.p.z);
        const z1 = -n.p.x * Math.sin(ay) + n.p.z * Math.cos(ay);
        const ax = Math.atan2(n.p.y, z1);
        S.tay = S.ay + wrap(ay - S.ay);
        S.tax = S.ax + wrap(ax - S.ax);
        S.aim = true;
      }
      S.tzoom = s.kind === "me" ? 1 : 1.3;
      S.tcx = window.innerWidth >= 1024 ? W * 0.36 : W / 2;
      root.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    },
    [nodes, reduce],
  );

  useEffect(() => {
    const S = st.current;
    const io = new IntersectionObserver(([e]) => (S.visible = e.isIntersecting));
    if (svg.current) io.observe(svg.current);
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!S.visible) return;
      if (S.aim) {
        S.ax += (S.tax - S.ax) * 0.08;
        S.ay += (S.tay - S.ay) * 0.08;
      } else if (!S.drag) {
        S.ay += S.vy + (reduce ? 0 : 0.0022);
        S.ax += S.vx;
        S.ax = Math.max(-1.2, Math.min(1.2, S.ax));
        S.vy *= 0.94;
        S.vx *= 0.94;
      }
      S.zoom += (S.tzoom - S.zoom) * 0.08;
      S.cx += (S.tcx - S.cx) * 0.08;
      const pos = new Map<string, { x: number; y: number; z: number; s: number }>();
      for (const n of nodes) {
        const r = rotate(n.p, S.ax, S.ay);
        const s = F / (F - r.z);
        pos.set(n.id, { x: S.cx + r.x * R * s * S.zoom, y: H / 2 + r.y * R * s * S.zoom, z: r.z, s });
      }
      for (const n of nodes) {
        const el = nodeEls.current.get(n.id);
        const p = pos.get(n.id)!;
        if (!el) continue;
        const depth = (p.z + 1) / 2; // 0 back .. 1 front
        el.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(0.72 + 0.45 * depth).toFixed(3)})`);
        el.style.opacity = String(n.kind === "skill" ? 0.28 + 0.72 * depth : 0.55 + 0.45 * depth);
        // Hide labels on the far side so the front of the globe stays readable.
        const lab = el.querySelector<SVGTextElement>("text.lab");
        if (lab) lab.style.opacity = n.kind === "skill" ? String(Math.max(0, Math.min(1, (depth - 0.42) * 4))) : "1";
      }
      edges.forEach(([a, b], i) => {
        const el = edgeEls.current[i];
        const pa = pos.get(a)!;
        const pb = pos.get(b)!;
        if (!el) return;
        el.setAttribute("x1", pa.x.toFixed(1));
        el.setAttribute("y1", pa.y.toFixed(1));
        el.setAttribute("x2", pb.x.toFixed(1));
        el.setAttribute("y2", pb.y.toFixed(1));
        el.style.opacity = String(0.15 + 0.55 * ((pa.z + pb.z + 2) / 4));
      });
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [nodes, edges, reduce]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && focus(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus]);

  const onPointerDown = (e: React.PointerEvent) => {
    const S = st.current;
    S.drag = true;
    S.aim = false;
    S.moved = 0;
    S.lastX = e.clientX;
    S.lastY = e.clientY;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const S = st.current;
    if (!S.drag) return;
    const dx = e.clientX - S.lastX;
    const dy = e.clientY - S.lastY;
    S.moved += Math.abs(dx) + Math.abs(dy);
    S.ay += dx * 0.006;
    S.ax = Math.max(-1.2, Math.min(1.2, S.ax - dy * 0.006));
    S.vy = dx * 0.0015;
    S.vx = -dy * 0.0015;
    S.lastX = e.clientX;
    S.lastY = e.clientY;
  };
  const onPointerUp = () => {
    st.current.drag = false;
  };

  const choose = (n: Node) => {
    if (st.current.moved > 6) return; // that was a drag, not a click
    if (n.kind === "me") focus({ kind: "me" });
    else if (n.kind === "group") focus({ kind: "group", gi: n.gi });
    else focus({ kind: "skill", gi: n.gi, si: n.si });
  };

  const lit = (a: string, b: string) => {
    const key = hover ?? selectedId;
    if (!key) return false;
    if (a === key || b === key) return true;
    const n = nodes.find((x) => x.id === key);
    return n?.kind === "skill" && (a === "me" || b === "me") && (a === `g${n.gi}` || b === `g${n.gi}`);
  };

  return (
    <div ref={root} className="scroll-mt-20">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface">
        <p className="pointer-events-none absolute left-5 top-4 z-10 text-sm text-muted">
          Drag to spin. Click any node to open it.
        </p>
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full cursor-grab touch-none select-none active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          role="group"
          aria-label="Mind map of skills. Use the list below the map to open a skill with the keyboard."
        >
          <defs>
            <radialGradient id="globe" cx="0.42" cy="0.38" r="0.7">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="var(--color-cobalt-soft)" />
            </radialGradient>
          </defs>
          <circle cx={W / 2} cy={H / 2} r={R * 1.08} fill="url(#globe)" opacity={sel ? 0 : 0.9} style={{ transition: "opacity 400ms" }} />
          <g>
            {edges.map(([a, b], i) => (
              <line
                key={`${a}-${b}`}
                ref={(el) => {
                  edgeEls.current[i] = el;
                }}
                stroke={lit(a, b) ? "var(--color-ink)" : "var(--color-line)"}
                strokeWidth={lit(a, b) ? 1.8 : 1.1}
              />
            ))}
          </g>
          {nodes.map((n) => {
            const isSel = n.id === selectedId;
            const dim = selGroup !== null && (n.kind === "me" || n.gi !== selGroup);
            const r = n.kind === "me" ? 24 : n.kind === "group" ? 15 : 7.5;
            return (
              <g
                key={n.id}
                ref={(el) => {
                  if (el) nodeEls.current.set(n.id, el);
                }}
                className="cursor-pointer"
                onPointerEnter={() => setHover(n.id)}
                onPointerLeave={() => setHover(null)}
                onClick={() => choose(n)}
              >
                <g style={{ opacity: n.kind === "me" && sel?.kind === "skill" ? 0 : dim ? 0.25 : 1, transition: "opacity 300ms" }}>
                  {isSel && !reduce && (
                    <motion.circle
                      r={r + 6}
                      fill="none"
                      stroke={n.color}
                      strokeWidth={2}
                      initial={{ opacity: 0.8, scale: 1 }}
                      animate={{ opacity: [0.8, 0], scale: [1, 1.9] }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                    />
                  )}
                  <circle
                    r={r}
                    fill={n.kind === "skill" ? "#fff" : n.color}
                    stroke={n.kind === "skill" ? n.color : "var(--color-ink)"}
                    strokeWidth={n.kind === "skill" ? 3 : 1.5}
                  />
                  {n.kind === "me" ? (
                    <text y={4.5} textAnchor="middle" className="fill-white font-display" style={{ fontSize: 13, fontWeight: 700 }}>
                      YA
                    </text>
                  ) : (
                    <text
                      className="lab fill-ink font-sans"
                      x={r + 5}
                      y={4.5}
                      style={{
                        fontSize: n.kind === "group" ? 15 : 13,
                        fontWeight: n.kind === "group" || isSel || hover === n.id ? 650 : 500,
                        paintOrder: "stroke",
                        stroke: "var(--color-surface)",
                        strokeWidth: 4,
                        strokeLinejoin: "round",
                      }}
                    >
                      {n.label}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
        </svg>

        <AnimatePresence>
          {sel && (
            <motion.aside
              key={selectedId}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
              transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
              className="border-t border-line bg-surface p-5 lg:absolute lg:inset-y-4 lg:right-4 lg:w-[400px] lg:overflow-y-auto lg:rounded-2xl lg:border lg:shadow-[0_12px_40px_-12px_rgba(20,35,27,0.25)]"
              aria-live="polite"
            >
              <Detail sel={sel} groups={groups} onPick={focus} />
              <button
                type="button"
                onClick={() => focus(null)}
                className="mt-6 rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-ink"
              >
                Back to the full map
              </button>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Keyboard and small-screen path into the same map. */}
      <div className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
        {groups.map((g, gi) => (
          <div key={g.name}>
            <button type="button" onClick={() => focus({ kind: "group", gi })} className="flex items-center gap-2 text-sm font-semibold text-ink hover:underline">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: GROUP_COLORS[gi] }} />
              {g.name}
            </button>
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm">
              {g.skills.map((s, si) => (
                <li key={s.label}>
                  <button type="button" onClick={() => focus({ kind: "skill", gi, si })} className="text-muted hover:text-cobalt">
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Detail({ sel, groups, onPick }: { sel: NonNullable<Selection>; groups: SkillGroup[]; onPick: (s: Selection) => void }) {
  if (sel.kind === "me") {
    return (
      <div>
        <h3 className="font-display text-2xl font-semibold text-ink">How the map works</h3>
        <p className="mt-2 leading-relaxed text-ink/85">
          Each coloured hub is a skill area and each node around it is a skill. Open a skill to see where I used it, then jump
          straight to that part of the project diagram.
        </p>
        <ul className="mt-4 space-y-1.5">
          {groups.map((g, gi) => (
            <li key={g.name}>
              <button type="button" className="flex items-center gap-2 text-ink hover:underline" onClick={() => onPick({ kind: "group", gi })}>
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: GROUP_COLORS[gi] }} />
                {g.name} <span className="text-muted">({g.skills.length})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const g = groups[sel.gi];
  const color = GROUP_COLORS[sel.gi];
  if (sel.kind === "group") {
    return (
      <div>
        <p className="flex items-center gap-2 text-sm text-muted">
          <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
          Skill area
        </p>
        <h3 className="mt-1 font-display text-2xl font-semibold text-ink">{g.name}</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {g.skills.map((s, si) => (
            <li key={s.label}>
              <button
                type="button"
                onClick={() => onPick({ kind: "skill", gi: sel.gi, si })}
                className="rounded-lg border border-line bg-paper px-3 py-1.5 text-sm text-ink hover:border-ink"
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const s = g.skills[sel.si];
  const uses = usesOf(s.label, s.match);
  return (
    <div>
      <p className="flex items-center gap-2 text-sm text-muted">
        <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
        {g.name}
      </p>
      <h3 className="mt-1 font-display text-3xl font-semibold text-ink">{s.label}</h3>
      {s.note && <p className="mt-3 leading-relaxed text-ink/85">{s.note}</p>}
      {uses.length === 0 && !s.note && <p className="mt-3 text-ink/85">Used in coursework.</p>}
      <ul className="mt-4 space-y-3">
        {uses.map((u, i) => (
          <motion.li
            key={u.name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.06 }}
            className="rounded-xl border border-line bg-paper p-3"
          >
            {u.kind === "project" ? (
              <>
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  {u.award?.icon === "trophy" && <AwardIcon icon="trophy" size={16} />}
                  {u.name}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink/85">{u.caption}</p>
                <button type="button" className="link mt-2 text-sm font-medium" onClick={() => selectProject(u.slug, u.tech)}>
                  Show it in the diagram
                </button>
              </>
            ) : (
              <>
                <p className="font-semibold text-ink">{u.name}</p>
                <p className="mt-1 text-sm text-ink/85">Used day to day as {u.role}.</p>
              </>
            )}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
