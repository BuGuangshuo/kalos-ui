import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { isTrigger, nodeMeta, type FlowNode, type NodeType, type Point, type Port, type View } from "./data";
import { H, magnify, snap, W, world } from "./geometry";
import type { Draft } from "./nodes";

// The CLI scaffolds React 19.0. Keep listeners stable while reading the latest canvas state.
export function useCanvasHandler<T>(handler: (event: T) => void) {
  const current = useRef(handler);
  useLayoutEffect(() => { current.current = handler; });
  return useCallback((event: T) => current.current(event), []);
}

type Gesture = { id: number; start: Point; view: View; moved: boolean } & (
  | { kind: "place"; type: NodeType }
  | { kind: "pan" }
  | { kind: "move"; node: FlowNode }
  | { kind: "connect"; node: FlowNode; port: Port }
  | { kind: "pinch"; distance: number }
);
type CanvasActions = {
  frame: RefObject<HTMLDivElement | null>;
  view: View;
  nodes: FlowNode[];
  pan: (v: View) => void;
  move: (node: FlowNode) => void;
  add: (type: NodeType, point: Point) => void;
  connect: (node: FlowNode, port: Port, target?: FlowNode, point?: Point) => void;
  tap: (p: Point) => void;
};

const center = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
function local(root: HTMLElement, event: { clientX: number; clientY: number }): Point {
  const box = root.getBoundingClientRect();
  return { x: (event.clientX - box.left) * root.clientWidth / box.width, y: (event.clientY - box.top) * root.clientHeight / box.height };
}

export function useCanvasGestures({ frame, view, nodes, pan, move, add, connect, tap }: CanvasActions) {
  const drag = useRef<Gesture | null>(null);
  const fingers = useRef(new Map<number, Point>());
  const suppress = useRef(false);
  const [moving, setMoving] = useState<FlowNode | null>(null);
  const [ghost, setGhost] = useState<FlowNode | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [panning, setPanning] = useState(false);
  const [space, setSpace] = useState(false);

  const scroll = useCanvasHandler((e: WheelEvent) => {
    if (!(e.target instanceof Element) || !e.target.closest(".wf-viewport") || e.target.closest(".wf-comment")) return;
    const full = document.documentElement.scrollHeight <= innerHeight + 1;
    if (!full && !e.ctrlKey && !e.metaKey && !frame.current?.contains(document.activeElement)) return;
    e.preventDefault();
    const scale = e.deltaMode ? 16 : 1;
    if (e.ctrlKey || e.metaKey) {
      pan(magnify(view, local(frame.current!, e), view.zoom * Math.exp(-e.deltaY * scale * .008)));
    } else {
      pan({ x: view.x - e.deltaX * scale, y: view.y - e.deltaY * scale, zoom: view.zoom });
    }
  });
  useEffect(() => {
    const root = frame.current!;
    const release = (e: KeyboardEvent) => { if (e.code === "Space") setSpace(false); };
    const reset = () => setSpace(false);
    root.addEventListener("wheel", scroll, { passive: false });
    window.addEventListener("keyup", release);
    window.addEventListener("blur", reset);
    return () => {
      root.removeEventListener("wheel", scroll);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", reset);
    };
  }, [frame, scroll]);

  const begin = (e: PointerEvent, subject?: FlowNode | NodeType, port?: Port) => {
    if (e.button !== 0 && e.button !== 1) return;
    e.stopPropagation();
    const start = local(frame.current!, e);
    const base = { id: e.pointerId, view, start, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (e.pointerType === "touch") {
      const points = fingers.current;
      points.set(e.pointerId, start);
      if (points.size >= 2) {
        const [a, b] = [...points.values()];
        drag.current = { ...base, kind: "pinch", distance: distance(a, b), start: center(a, b), moved: true };
        setMoving(null);
        setDraft(null);
        return;
      }
    }
    if (!subject || space || e.button === 1) {
      drag.current = { ...base, kind: "pan" };
    } else if (typeof subject === "string") {
      drag.current = { ...base, kind: "place", type: subject };
    } else if (port) {
      drag.current = { ...base, kind: "connect", node: subject, port };
    } else {
      drag.current = { ...base, kind: "move", node: subject };
    }
  };

  const update = (e: PointerEvent) => {
    const g = drag.current;
    if (!g || (e.pointerId !== g.id && g.kind !== "pinch")) return;
    const p = local(frame.current!, e);
    if (g.kind === "pinch") {
      fingers.current.set(e.pointerId, p);
      const [a, b] = [...fingers.current.values()];
      if (!a || !b) return;
      const mid = center(a, b);
      const next = magnify(g.view, g.start, g.view.zoom * distance(a, b) / Math.max(g.distance, 1));
      pan({ ...next, x: next.x + mid.x - g.start.x, y: next.y + mid.y - g.start.y });
      return;
    }
    if (!g.moved && distance(g.start, p) < 4) return;
    g.moved = true;
    const delta = { x: p.x - g.start.x, y: p.y - g.start.y };
    const point = world(p, g.view);
    switch (g.kind) {
      case "pan":
        setPanning(true);
        pan({ ...g.view, x: g.view.x + delta.x, y: g.view.y + delta.y });
        break;
      case "move":
        setMoving({ ...g.node, x: snap(g.node.x + delta.x / g.view.zoom), y: snap(g.node.y + delta.y / g.view.zoom) });
        break;
      case "place":
        setGhost({ id: "ghost", type: g.type, title: nodeMeta(g.type).label, x: point.x - W / 2, y: point.y - H / 2 });
        break;
      case "connect": {
        const target = nodes.find(n => n !== g.node && !isTrigger(n.type) &&
          point.x >= n.x - 8 && point.x <= n.x + W + 8 && point.y >= n.y - 16 && point.y <= n.y + H);
        setDraft({ from: g.node, port: g.port, point, target });
      }
    }
  };

  const cancel = () => {
    suppress.current = !!drag.current?.moved;
    drag.current = null;
    fingers.current.clear();
    setMoving(null);
    setGhost(null);
    setDraft(null);
    setPanning(false);
  };

  const finish = (e: PointerEvent) => {
    const g = drag.current;
    fingers.current.delete(e.pointerId);
    if (!g || (e.pointerId !== g.id && g.kind !== "pinch")) return;
    const p = local(frame.current!, e);
    if (g.kind === "move" && moving) move(moving);
    if (g.kind === "place" && ghost) {
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      if (hit?.closest(".wf-viewport")) add(ghost.type, { x: snap(ghost.x), y: snap(ghost.y) });
    }
    if (g.kind === "connect") connect(g.node, g.port, draft?.target, g.moved ? world(p, view) : undefined);
    if (g.kind === "pan" && !g.moved && !space) tap(world(p, view));
    cancel();
  };
  return {
    begin, cancel, space, setSpace, draft, ghost, moving, panning,
    events: {
      onPointerDownCapture: () => { suppress.current = false; },
      onPointerMove: update, onPointerUp: finish, onPointerCancel: cancel,
      onClickCapture: (e: React.MouseEvent) => {
        if (suppress.current && e.detail) { e.preventDefault(); e.stopPropagation(); }
        suppress.current = false;
      },
    },
  };
}
