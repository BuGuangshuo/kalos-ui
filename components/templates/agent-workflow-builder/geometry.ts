import type { FlowEdge, FlowNode, Point, Port, View } from "./data";

export const W = 272;
export const H = 110;
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
export const snap = (n: number) => Math.round(n / 10) * 10;
export const portX = { out: W / 2, yes: 80, no: W - 80 };
export const outlet = (node: FlowNode, port: Port) => ({ x: node.x + portX[port], y: node.y + H });
export const inlet = (node: FlowNode) => ({ x: node.x + W / 2, y: node.y });
export const world = (p: Point, v: View) => ({ x: (p.x - v.x) / v.zoom, y: (p.y - v.y) / v.zoom });
export const screen = (p: Point, v: View) => ({ x: p.x * v.zoom + v.x, y: p.y * v.zoom + v.y });

export function curve(start: Point, end: Point) {
  const bend = Math.max(28, Math.abs(end.y - start.y) * 0.5);
  return `M${start.x} ${start.y} C${start.x} ${start.y + bend} ${end.x} ${end.y - bend} ${end.x} ${end.y}`;
}

export function magnify(view: View, center: Point, zoom: number): View {
  const pivot = world(center, view);
  const next = clamp(zoom, 0.2, 2);
  return { x: center.x - pivot.x * next, y: center.y - pivot.y * next, zoom: next };
}

export type Bounds = { width: number; height: number; left: number; right: number; mobile: boolean };

export function fitView(nodes: FlowNode[], bounds: Bounds, initial = false): View {
  if (!nodes.length) return { x: 0, y: 0, zoom: 1 };
  const { width, height, left, right, mobile } = bounds;
  const x0 = Math.min(...nodes.map(n => n.x));
  const x1 = Math.max(...nodes.map(n => n.x + W));
  const y0 = Math.min(...nodes.map(n => n.y)) - 26;
  const y1 = Math.max(...nodes.map(n => n.y + H)) + 34;
  const available = width - left - right;
  const scale = Math.min((available - (mobile ? 80 : 48)) / (x1 - x0), (height - 160) / (y1 - y0));
  const zoom = clamp(scale, initial ? (mobile ? 0.6 : 0.9) : 0.2, 1);
  return {
    x: left + Math.max(24 - x0 * zoom, (available - (x0 + x1) * zoom) / 2),
    y: Math.max(64 - y0 * zoom, (height - (y0 + y1) * zoom) / 2 - 4),
    zoom,
  };
}

// Pan just far enough to expose the node between the floating panels.
export function reveal(view: View, node: Point, bounds: Bounds): View {
  const { left, right, width, height } = bounds;
  const anchor = screen(node, view);
  const x = clamp(anchor.x, left + 18, width - right - W * view.zoom - 18);
  const y = clamp(anchor.y, 64 + 26 * view.zoom, height - 80 - H * view.zoom);
  return { ...view, x: view.x + x - anchor.x, y: view.y + y - anchor.y };
}

export function neighbor(nodes: FlowNode[], edges: FlowEdge[], node: FlowNode, key: string) {
  if (key === "Home") return nodes[0];
  if (key === "End") return nodes.at(-1);
  if (key === "ArrowUp" || key === "ArrowDown") {
    const id = key === "ArrowUp" ? edges.find(e => e.to === node.id)?.from : edges.find(e => e.from === node.id)?.to;
    const next = nodes.find(n => n.id === id);
    if (next) return next;
  }
  const dir = key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
  const row = nodes.filter(n => Math.abs(n.y - node.y) < H / 2 && (n.x - node.x) * dir > 0);
  return row.sort((a, b) => (a.x - b.x) * dir)[0] ?? nodes[nodes.indexOf(node) + dir];
}
