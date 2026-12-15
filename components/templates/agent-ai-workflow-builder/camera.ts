import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from "react";
import { card, clampZoom, frame, type Camera, type layout } from "./geometry";

type Point = { x: number; y: number };
type Size = { width: number; height: number };
const initialView: Camera = { x: 0, y: 0, zoom: 1 };

function zoomAt(view: Camera, anchor: Point, scale: number): Camera {
  const zoom = clampZoom(scale);
  if (zoom === view.zoom) return view;
  const ratio = zoom / view.zoom;
  return { x: anchor.x + (view.x - anchor.x) * ratio, y: anchor.y + (view.y - anchor.y) * ratio, zoom };
}

function localPoint(el: HTMLElement, event: { clientX: number; clientY: number }) {
  const box = el.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) * el.clientWidth / box.width,
    y: (event.clientY - box.top) * el.clientHeight / box.height,
  };
}

function gesture(points: Map<number, Point>) {
  const [a, b] = points.values();
  return b ? {
    x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
    distance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)),
  } : { ...a, distance: 0 };
}

export function useCamera(stage: RefObject<HTMLDivElement | null>, size: Size,
  graph: ReturnType<typeof layout>, vertical: boolean, target: number) {
  const world = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);
  const [following, setFollowing] = useState(true);
  const [scale, setScale] = useState<number | "fit" | null>(null);
  const [dragging, setDragging] = useState(false);
  const pointers = useRef(new Map<number, Point>());
  const moved = useRef(false);
  const current = useRef(initialView);
  const destination = useRef(initialView);
  const animation = useRef(0);
  const previous = useRef({ size, vertical, scale });
  const { x, y, zoom } = frame(size, graph, vertical, target, scale);

  // Pan the entire scene in one transform. Reposition the repeating tile only
  // in whole multiples of its pitch, keeping its surface close to viewport size.
  const paint = useCallback((view: Camera) => {
    current.current = view;
    const { x, y, zoom } = view;
    const grid = dots.current!.style;
    // Thin the grid at small scales without shifting the surviving dots.
    let pitch = 20;
    while (pitch * zoom < 16) pitch *= 2;
    const chunk = pitch * 10;
    const origin = (offset: number) => -Math.ceil(offset / zoom / chunk) * chunk;
    grid.backgroundSize = `${pitch}px ${pitch}px`;
    grid.transform = `translate(${origin(x)}px, ${origin(y)}px)`;
    grid.width = `${size.width / zoom + chunk}px`;
    grid.height = `${size.height / zoom + chunk}px`;
    grid.setProperty("--cw-pixel", `${1 / zoom}px`);
    world.current!.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${zoom})`;
  }, [size]);

  const glide = useCallback((to: Camera, duration: number) => {
    cancelAnimationFrame(animation.current);
    destination.current = to;
    const from = current.current;
    if (!duration) return paint(to);
    const start = performance.now();
    function tick(now: number) {
      const t = Math.max(0, (now - start) / duration);
      if (t >= 1) return paint(to);
      const mix = (a: number, b: number) => b + (a - b) * (1 - t) ** 4;
      paint({ x: mix(from.x, to.x), y: mix(from.y, to.y), zoom: mix(from.zoom, to.zoom) });
      animation.current = requestAnimationFrame(tick);
    }
    animation.current = requestAnimationFrame(tick);
  }, [paint]);

  useLayoutEffect(() => {
    const prev = previous.current;
    previous.current = { size, vertical, scale };
    if (vertical !== prev.vertical) {
      setScale(null);
      setFollowing(true);
    }
    if (!size.width) return;
    if (following) {
      const duration = size !== prev.size ? 0 : scale !== prev.scale ? 150 : 420;
      glide({ x, y, zoom }, duration);
    } else if (size !== prev.size) glide(current.current, 0);
  }, [following, size, vertical, scale, x, y, zoom, glide]);
  useLayoutEffect(() => () => cancelAnimationFrame(animation.current), []);

  // High-frequency inputs accumulate against the displayed position, even
  // when several wheel events arrive before React commits the next render.
  const move = useCallback((view: Camera) => {
    setFollowing(false);
    glide(view, 0);
  }, [glide]);
  useEffect(() => {
    const el = stage.current!;
    function wheel(event: WheelEvent) {
      event.preventDefault();
      const view = current.current;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientHeight : 1;
      const dy = event.deltaY * unit;
      if (event.ctrlKey || event.metaKey) {
        move(zoomAt(view, localPoint(el, event), view.zoom * Math.exp(-dy * .01)));
      } else {
        move({ ...view, x: view.x - event.deltaX * unit, y: view.y - dy });
      }
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [move, stage]);

  function changeZoom(delta: number) {
    const view = destination.current;
    const next = zoomAt(view, { x: size.width / 2, y: size.height / 2 }, view.zoom * 1.2 ** delta);
    if (following) setScale(next.zoom);
    else glide(next, 150);
  }

  function reveal(index: number) {
    const { x, y, zoom } = current.current;
    const [left, top] = graph.points[index];
    if (x + left * zoom < 12 || x + (left + card.width) * zoom > size.width - 12 ||
      y + top * zoom < 54 || y + (top + card.height) * zoom > size.height - 48) {
      setFollowing(false);
      glide(frame(size, graph, vertical, index, zoom), 420);
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const points = pointers.current;
    if (!points.size) moved.current = false;
    const target = event.target as Element;
    if (event.button !== 0 || points.size >= 2 || target.closest(".cw-bar,.cw-tools,.cw-test")) return;
    // Keep taps on the original node, including when a pinch starts over a card.
    const capture = target.closest("button.cw-node") ?? event.currentTarget;
    capture.setPointerCapture(event.pointerId);
    points.set(event.pointerId, localPoint(event.currentTarget, event));
    if (points.size === 2) moved.current = true;
  }
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const points = pointers.current;
    const last = points.get(event.pointerId);
    if (!last) return;
    const point = localPoint(event.currentTarget, event);
    if (!moved.current && (event.target as Element).closest("button.cw-node") &&
      Math.hypot(point.x - last.x, point.y - last.y) < 3) return;
    moved.current = true;
    const from = gesture(points);
    points.set(event.pointerId, point);
    const to = gesture(points);
    const view = current.current;
    const next = from.distance ? zoomAt(view, from, view.zoom * to.distance / from.distance) : view;
    setDragging(true);
    move({ ...next, x: next.x + to.x - from.x, y: next.y + to.y - from.y });
  }
  function onLostPointerCapture(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
    if (!pointers.current.size) setDragging(false);
  }
  function onClickCapture(event: MouseEvent<HTMLDivElement>) {
    if (moved.current && event.detail && (event.target as Element).closest(".cw-node")) {
      event.stopPropagation();
    }
  }

  return {
    world, dots, following, dragging, changeZoom, reveal,
    events: { onPointerDown, onPointerMove, onLostPointerCapture, onClickCapture },
    fit() { setScale("fit"); setFollowing(true); },
    toggleFollow() {
      if (following) move(current.current);
      else { setScale(current.current.zoom); setFollowing(true); }
    },
  };
}
