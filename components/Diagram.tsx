"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useMemo, useRef } from "react";
import type { Diagram as DiagramT } from "@/content/types";
import { CANVAS, NODE, activeEdges, edgeKey, nodeMap, packetTrack, segment, toPath } from "@/lib/diagram";

type Props = { diagram: DiagramT; path: string[]; also?: string[]; label: string };

export function Diagram({ diagram, path, also = [], label }: Props) {
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  // Draw the diagram in (boxes pop, wires extend) the first time it scrolls into view.
  const inView = useInView(svgRef, { once: true, margin: "-40px" });
  const shown = reduce || inView;
  const map = useMemo(() => nodeMap(diagram), [diagram]);
  const lit = useMemo(() => new Set([...path, ...also]), [path, also]);
  const litEdges = useMemo(() => activeEdges(path), [path]);
  const track = useMemo(() => packetTrack(diagram, path), [diagram, path]);
  const pulseOnly = path.length === 1;
  const trackKey = path.join(">");
  const duration = Math.max(1.4, track.length / 190);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${CANVAS.w} ${CANVAS.h}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full select-none"
    >
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="var(--color-line)" opacity="0.7" />
        </pattern>
      </defs>
      <rect width={CANVAS.w} height={CANVAS.h} fill="url(#grid)" />

      {diagram.edges.map(([a, b], i) => {
        const na = map.get(a);
        const nb = map.get(b);
        if (!na || !nb) return null;
        const on = litEdges.has(edgeKey(a, b));
        return (
          <motion.path
            key={edgeKey(a, b)}
            d={toPath(segment(na, nb))}
            initial={reduce ? false : { pathLength: 0 }}
            animate={shown ? { pathLength: 1 } : undefined}
            transition={{ duration: 0.5, delay: 0.25 + i * 0.07, ease: "easeOut" }}
            fill="none"
            stroke={on ? "var(--color-cobalt)" : "var(--color-line)"}
            strokeWidth={on ? 2.25 : 1.5}
            strokeLinejoin="round"
            style={{ transition: "stroke 250ms, stroke-width 250ms" }}
          />
        );
      })}

      {shown && !pulseOnly && track.pts.length > 1 && (
        <motion.circle
          key={trackKey}
          r={6.5}
          fill="var(--color-saffron)"
          stroke="var(--color-ink)"
          strokeWidth={1.5}
          initial={{ cx: track.pts[0].x, cy: track.pts[0].y }}
          animate={
            reduce
              ? { cx: track.pts[track.pts.length - 1].x, cy: track.pts[track.pts.length - 1].y }
              : { cx: track.pts.map((p) => p.x), cy: track.pts.map((p) => p.y) }
          }
          transition={
            reduce
              ? { duration: 0 }
              : { duration, times: track.times, ease: "linear", repeat: Infinity, repeatDelay: 0.7 }
          }
        />
      )}

      {diagram.nodes.map((n, i) => {
        const on = lit.has(n.id);
        const inPath = path.includes(n.id);
        return (
          <g
            key={n.id}
            transform={`translate(${n.x - NODE.w / 2} ${n.y - NODE.h / 2})`}
            style={{ opacity: on ? 1 : 0.42, transition: "opacity 250ms" }}
          >
            <motion.g
              initial={reduce ? false : { opacity: 0, scale: 0.6 }}
              animate={shown ? { opacity: 1, scale: 1 } : undefined}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: i * 0.07 }}
              style={{ transformOrigin: `${NODE.w / 2}px ${NODE.h / 2}px` }}
            >
            {pulseOnly && inPath && !reduce && (
              <motion.rect
                key={`pulse-${trackKey}`}
                width={NODE.w}
                height={NODE.h}
                rx={12}
                fill="none"
                stroke="var(--color-saffron)"
                strokeWidth={2}
                initial={{ opacity: 0.9, scale: 1 }}
                animate={{ opacity: [0.9, 0], scale: [1, 1.12] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
                style={{ transformOrigin: `${NODE.w / 2}px ${NODE.h / 2}px`, transformBox: "fill-box" }}
              />
            )}
            <rect
              width={NODE.w}
              height={NODE.h}
              rx={12}
              fill={on ? "var(--color-surface)" : "var(--color-paper)"}
              stroke={inPath ? "var(--color-cobalt)" : "var(--color-line)"}
              strokeWidth={inPath ? 1.75 : 1}
            />
            <text
              x={NODE.w / 2}
              y={n.sub ? 20 : NODE.h / 2 + 4.5}
              textAnchor="middle"
              className="fill-ink font-sans"
              style={{ fontSize: 13, fontWeight: 600 }}
            >
              {n.label}
            </text>
            {n.sub && (
              <text x={NODE.w / 2} y={36} textAnchor="middle" className="fill-muted font-sans" style={{ fontSize: 10.5 }}>
                {n.sub}
              </text>
            )}
            </motion.g>
          </g>
        );
      })}

    </svg>
  );
}
