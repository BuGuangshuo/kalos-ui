import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from "react";

type Size = { width: number; height: number };
type Point = { x: number; y: number };
type View = Point & { zoom: number };

export function useSize(ref: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = ref.current!;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth) setSize({ width: element.clientWidth, height: element.clientHeight });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

export function layout({ width, height }: Size, waiting: number) {
  const vertical = width < 640;
  const zoom = vertical ? Math.max(.25, Math.min(1, (width - 32) / 276)) :
    Math.max(.3, Math.min(1, (width - 96) / 1076, (height - 256) / 392));
  const fit = vertical
    ? { x: (width - 276 * zoom) / 2, y: 58, zoom }
    : { x: (width - 1076 * zoom) / 2, y: height / 2 - 11 - 241 * zoom, zoom };
  const points = [0, 1, 2, 3, 4].map(i => vertical
    ? { x: i ? 28 : 0, y: i ? 192 + (i - 1) * 176 + (waiting > 0 && i > waiting ? 118 : 0) : 0 }
    : { x: i ? (i - 1) * 276 : 414, y: i ? 240 : 0 });
  return { fit, points, vertical };
}

function zoomAt(view: View, anchor: Point, factor: number) {
  const zoom = Math.max(.25, Math.min(2, view.zoom * factor));
  return {
    x: anchor.x + (view.x - anchor.x) * zoom / view.zoom,
    y: anchor.y + (view.y - anchor.y) * zoom / view.zoom,
    zoom,
  };
}

function localPoint(el: HTMLElement, ev: { clientX: number; clientY: number }) {
  const rect = el.getBoundingClientRect();
  return { x: (ev.clientX - rect.left) * el.clientWidth / rect.width, y: (ev.clientY - rect.top) * el.clientHeight / rect.height };
}

export function useCamera(size: Size, waiting: number, panel: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const { fit, points, vertical } = layout(size, waiting);
  const current = useRef(fit);
  const target = useRef(fit);
  const frame = useRef(0);
  const drag = useRef<Point | null>(null);
  const moved = useRef(false);
  const paint = useCallback((view: View) => {
    current.current = view;
    const { x, y, zoom } = view;
    let pitch = 20 * zoom;
    while (pitch < 16) pitch *= 2;
    stage.current!.style.backgroundPosition = `${x}px ${y}px`;
    stage.current!.style.backgroundSize = `${pitch}px ${pitch}px`;
    world.current!.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${zoom})`;
  }, []);
  const glide = useCallback((view: View, duration = 350) => {
    cancelAnimationFrame(frame.current);
    target.current = view;
    if (!duration) return paint(view);
    const from = current.current;
    const start = performance.now();
    function animate(now: number) {
      const t = Math.max(0, (now - start) / duration);
      if (t >= 1) return paint(view);
      const mix = (a: number, b: number) => b + (a - b) * (1 - t) ** 4;
      paint({ x: mix(from.x, view.x), y: mix(from.y, view.y), zoom: mix(from.zoom, view.zoom) });
      frame.current = requestAnimationFrame(animate);
    }
    frame.current = requestAnimationFrame(animate);
  }, [paint]);
  function reveal(index: number, reservePanel: boolean) {
    const { x, y, zoom } = target.current;
    const point = points[index];
    const left = x + point.x * zoom, top = y + point.y * zoom;
    const right = size.width - (reservePanel && !vertical ? 396 : 30);
    const bottom = size.height - 64;
    const dx = Math.max(24 - left, Math.min(0, right - left - 248 * zoom));
    const dy = Math.max(56 - top, Math.min(0, bottom - top - (index === waiting ? 258 : 152) * zoom));
    if (dx || dy) glide({ x: x + dx, y: y + dy, zoom });
  }

  const waitingPoint = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    waitingPoint.current = waiting < 0 ? null : () => reveal(waiting, panel);
  });
  useLayoutEffect(() => {
    if (!size.width) return;
    glide(layout(size, -1).fit, 0);
    return () => cancelAnimationFrame(frame.current);
  }, [size, glide]);
  useLayoutEffect(() => { waitingPoint.current?.(); }, [waiting, size]);

  useEffect(() => {
    const el = stage.current!;
    function wheel(ev: WheelEvent) {
      ev.preventDefault();
      const view = current.current;
      const unit = ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? el.clientHeight : 1;
      glide(ev.ctrlKey || ev.metaKey ? zoomAt(view, localPoint(el, ev), Math.exp(-ev.deltaY * unit * .01)) :
        { ...view, x: view.x - ev.deltaX * unit, y: view.y - ev.deltaY * unit }, 0);
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [glide]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    moved.current = false;
    if ((event.target as Element).closest(".ar-request")) return;
    drag.current = localPoint(event.currentTarget, event);
    const source = (event.target as Element).closest(".ar-card[role=button]") ?? event.currentTarget;
    source.setPointerCapture(event.pointerId);
  }
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !event.isPrimary) return;
    const point = localPoint(event.currentTarget, event);
    const dx = point.x - drag.current.x, dy = point.y - drag.current.y;
    if (!moved.current && Math.hypot(dx, dy) < 3) return;
    moved.current = true;
    const view = current.current;
    glide({ ...view, x: view.x + dx, y: view.y + dy }, 0);
    drag.current = point;
  }
  return {
    stage, world, points, vertical, reveal, moved,
    events: { onPointerDown, onPointerMove, onLostPointerCapture: () => { drag.current = null; } },
    fit: () => glide(fit),
    zoom: (delta: number) => glide(zoomAt(target.current, { x: size.width / 2, y: size.height / 2 }, 1.2 ** delta), 350),
  };
}
