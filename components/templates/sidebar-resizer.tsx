"use client";

import { useRef, useState } from "react";
import "./sidebar-resizer-colors.css";
import "./sidebar-resizer.css";

const minimum = 220;
const maximum = 380;

export function SidebarResizer({ initialWidth, controls }: { initialWidth: number; controls?: string }) {
  const element = useRef<HTMLDivElement>(null);
  const dragStart = useRef({ x: 0, width: initialWidth });
  const [width, setWidth] = useState(initialWidth);
  const [dragging, setDragging] = useState(false);

  function resize(value: number) {
    const next = Math.round(Math.max(minimum, Math.min(maximum, value)));
    setWidth(next);
    element.current?.parentElement?.style.setProperty("--dashboard-sidebar-width", next + "px");
  }

  return (
    <div
      ref={element}
      className="dashboard-sidebar-resizer"
      aria-controls={controls}
      role="separator"
      aria-label="调整侧栏宽度"
      aria-orientation="vertical"
      aria-valuemin={minimum}
      aria-valuemax={maximum}
      aria-valuenow={width}
      tabIndex={0}
      data-dragging={dragging || undefined}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
        dragStart.current = { x: event.clientX, width };
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          resize(dragStart.current.width + event.clientX - dragStart.current.x);
        }
      }}
      onLostPointerCapture={() => setDragging(false)}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 32 : 8;
        const target = { ArrowLeft: width - step, ArrowRight: width + step, Home: minimum, End: maximum }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        resize(target);
      }}
    />
  );
}
