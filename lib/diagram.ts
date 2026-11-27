import type { Diagram, DiagramNode } from "@/content/types";

export const CANVAS = { w: 680, h: 360 };
export const NODE = { w: 124, h: 48 };

type Pt = { x: number; y: number };

/** Schematic routing: straight when aligned, otherwise an elbow at the midpoint. */
export function segment(a: DiagramNode, b: DiagramNode): Pt[] {
  if (Math.abs(a.y - b.y) < 2 || Math.abs(a.x - b.x) < 2) return [a, b];
  const mx = (a.x + b.x) / 2;
  return [a, { x: mx, y: a.y }, { x: mx, y: b.y }, b];
}

export function toPath(points: Pt[]) {
  return points.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
}

export function nodeMap(d: Diagram) {
  return new Map(d.nodes.map((n) => [n.id, n]));
}

/** Every point the packet visits along a node path, plus keyframe times weighted by distance. */
export function packetTrack(d: Diagram, path: string[]) {
  const map = nodeMap(d);
  const pts: Pt[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const a = map.get(path[i]);
    const b = map.get(path[i + 1]);
    if (!a || !b) continue;
    const seg = segment(a, b);
    pts.push(...(pts.length ? seg.slice(1) : seg));
  }
  let total = 0;
  const dist = [0];
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    dist.push(total);
  }
  return { pts, times: dist.map((v) => (total ? v / total : 0)), length: total };
}

export function edgeKey(a: string, b: string) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function activeEdges(path: string[]) {
  const s = new Set<string>();
  for (let i = 0; i < path.length - 1; i++) s.add(edgeKey(path[i], path[i + 1]));
  return s;
}
