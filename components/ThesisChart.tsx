"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import type { ResultBar } from "@/content/research";

/** Next-day direction accuracy on a 40-80% scale; bars grow in when the chart scrolls into view. */
export function ThesisChart({ bars }: { bars: ResultBar[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const show = reduce || inView;
  const min = 40;
  const max = 80;
  const w = 520;
  const rowH = 54;
  const left = 150;
  const plot = w - left - 70;
  const x = (v: number) => left + ((v - min) / (max - min)) * plot;
  const h = bars.length * rowH + 34;

  return (
    <figure>
      <svg ref={ref} viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-labelledby="thesis-chart-title">
        <title id="thesis-chart-title">
          {`Next-day Bitcoin direction accuracy: ${bars.map((b) => `${b.label} ${b.value}%`).join(", ")}`}
        </title>
        {[40, 50, 60, 70, 80].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={8} y2={h - 26} stroke="var(--color-line)" strokeDasharray="3 4" />
            <text x={x(t)} y={h - 8} textAnchor="middle" className="fill-muted" style={{ fontSize: 11 }}>
              {t}%
            </text>
          </g>
        ))}
        {bars.map((b, i) => {
          const y = 12 + i * rowH;
          const best = i === bars.length - 1;
          const d = 0.2 + i * 0.25;
          return (
            <g key={b.label}>
              <text x={0} y={y + 16} className="fill-ink" style={{ fontSize: 13, fontWeight: 600 }}>
                {b.label}
              </text>
              <text x={0} y={y + 32} className="fill-muted" style={{ fontSize: 11 }}>
                {b.note}
              </text>
              <motion.rect
                x={x(min)}
                y={y + 6}
                height={24}
                rx={6}
                fill={i === 0 ? "var(--color-line)" : best ? "var(--color-cobalt)" : "var(--color-cobalt-mid)"}
                initial={reduce ? false : { width: 0 }}
                animate={show ? { width: x(b.value) - x(min) } : undefined}
                transition={{ duration: 0.9, delay: d, ease: [0.2, 0.7, 0.2, 1] }}
              />
              <motion.g initial={reduce ? false : { opacity: 0 }} animate={show ? { opacity: 1 } : undefined} transition={{ delay: d + 0.7 }}>
                {b.spread && (
                  <g stroke="var(--color-ink)" strokeWidth={1.5}>
                    <line x1={x(b.value - b.spread)} x2={x(b.value + b.spread)} y1={y + 18} y2={y + 18} />
                    <line x1={x(b.value - b.spread)} x2={x(b.value - b.spread)} y1={y + 12} y2={y + 24} />
                    <line x1={x(b.value + b.spread)} x2={x(b.value + b.spread)} y1={y + 12} y2={y + 24} />
                  </g>
                )}
                <text x={x(b.value + (b.spread ?? 0)) + 8} y={y + 23} className="fill-ink" style={{ fontSize: 13, fontWeight: 600 }}>
                  {b.value}%
                </text>
              </motion.g>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-xs text-muted">
        Next-day direction accuracy. Scale starts at 40%. The cross-validated bar shows ± one standard deviation.
      </figcaption>
    </figure>
  );
}
