import { clamp } from "./elements";

export const card = { width: 240, height: 96 };
const emptyWidth = 200;
const pair = card.width * 2 + 72 + 96;
const branchY = 26 + card.height + 66;
const across = [
  [0, 26], [card.width + 72, 26], [pair, 26], [pair + card.width + 72, 26],
  [pair * 2, 26], [pair * 2, branchY], [pair, branchY],
];
const down = [0, 56, 154, 210, 308, 406, 504].map((gap, i) => [30, 26 + i * card.height + gap]);
const placeholder = [[0, 0], [248, 0], [496, 0]];

export function layout(vertical: boolean, count: number) {
  const points = count ? (vertical ? down : across).slice(0, count) : placeholder;
  const node = count ? card : { ...card, width: emptyWidth };
  return {
    points, node,
    width: Math.max(...points.map(([x]) => x)) + node.width,
    height: Math.max(...points.map(([, y]) => y)) + card.height,
  };
}

export type Camera = { x: number; y: number; zoom: number };
export const clampZoom = (zoom: number) => clamp(zoom, .35, 2);

export function frame(view: { width: number; height: number }, graph: ReturnType<typeof layout>,
  vertical: boolean, target: number, scale: number | "fit" | null): Camera {
  const { width, height } = view;
  if (!width || !height) return { x: 24, y: 56, zoom: 1 };
  // In the stacked layout, fit the column and keep the active step visible.
  const fit = Math.min((width - 48) / graph.width, vertical ? 1 : (height - 108) / graph.height, 1);
  const zoom = clampZoom(scale === "fit" || (target < 0 && scale === null) ? fit
    : scale ?? (vertical ? 1 : clamp((width - 48) / 816, .8, 1)));
  const [left, top] = graph.points[target] ?? [0, 0];
  const x = graph.width * zoom <= width - 48 ? (width - graph.width * zoom) / 2
    : clamp(width / 2 - (left + graph.node.width / 2) * zoom, width - 24 - graph.width * zoom, 24);
  const y = graph.height * zoom <= height - 108 ? (height - graph.height * zoom) / 2 - 4
    : clamp(height / 2 - (top + card.height / 2) * zoom - 4, height - 64 - graph.height * zoom, 56);
  return { x, y, zoom };
}

// Route the two side branches around the intervening steps in portrait mode.
export function connector(points: number[][], from: number, to: number, vertical: boolean, empty: boolean) {
  const [x, y] = points[from], [u, v] = points[to];
  const side = vertical && to !== from + 1;
  const x1 = x + (vertical ? side ? 0 : card.width / 2 : empty ? emptyWidth : card.width);
  const y1 = y + (vertical && !side ? card.height : card.height / 2);
  const x2 = u + (vertical && !side ? card.width / 2 : 0);
  const y2 = v + (vertical && !side ? 0 : card.height / 2);
  const start = `M${x1} ${y1}`;
  const ports = { outlet: { left: x1, top: y1 }, inlet: { left: x2, top: y2 } };
  if (side) {
    const lane = to === 6 ? 0 : 12;
    return { ...ports, d: `${start}H${lane+7}q-7 0 -7 7V${y2-7}q0 7 7 7H${x2}`, x: x2 - 32, y: y2 - 14 };
  }
  if (vertical) return { ...ports, d: `${start}V${y2}`, x: x2, y: (y1 + y2) / 2 - 5 };
  const d = y1 === y2 ? `${start}H${x2}` : `${start}h15q7 0 7 7V${y2 - 7}q0 7 7 7H${x2}`;
  return { ...ports, d, x: (x1 + x2) / 2 + (y1 === y2 ? 0 : 14), y: y2 - 11 };
}

export function neighbour(points: number[][], index: number, key: string) {
  if (key === "Home") return 0;
  if (key === "End") return points.length - 1;
  const [x, y] = points[index];
  let best = Infinity, next = index;
  points.forEach(([u, v], i) => {
    const along = key === "ArrowLeft" ? x - u : key === "ArrowRight" ? u - x : key === "ArrowUp" ? y - v : v - y;
    const across = key === "ArrowLeft" || key === "ArrowRight" ? v - y : u - x;
    const distance = along + 2 * Math.abs(across);
    if (along > 0 && distance < best) { best = distance; next = i; }
  });
  return next;
}
