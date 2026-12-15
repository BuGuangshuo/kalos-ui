import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { SlackLogo } from "../ai-chat-shell/brand";
import { Icon, type IconName } from "../ai-chat-shell/icons";
import type { Step } from "./data";

export function Mark({ animated = false }: { animated?: boolean }) {
  return <span className="cw-mark" data-animated={animated || undefined} aria-hidden>
    {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ animationDelay: `-${(i % 3 + Math.floor(i / 3)) * 170}ms` }} />)}
  </span>;
}

export function Sheets({ size = 13 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path fill="#0f9d58" d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/>
    <path fill="#87ceac" d="M14 2v6h6Z"/>
    <path fill="white" fillRule="evenodd" d="M7 11h10v8H7zm1 1v2h3v-2zm5 0v2h3v-2zm-5 3v3h3v-3zm5 0v3h3v-3z"/>
  </svg>;
}

export function Tile({ id }: { id: Step["id"] }) {
  return <span className="cw-tile" aria-hidden>
    {id === "start" ? <Icon name="clock" size={13} /> : id === "check" ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="m8 7-5 5 5 5m8-10 5 5-5 5" />
      </svg>
      : id === "write" ? <Mark /> : id === "review" ? <SlackLogo /> : id === "ask" ?
        <svg viewBox="0 0 24 24">
          <path fill="#4285f4" d="M2 8l4 3v9H3a1 1 0 0 1-1-1Z"/>
          <path fill="#34a853" d="M22 8l-4 3v9h3a1 1 0 0 0 1-1Z"/>
          <path fill="#ea4335" d="M2 8V6a2 2 0 0 1 3-1l7 5 6-4v5l-6 4Z"/>
          <path fill="#fbbc04" d="M18 6l1-1a2 2 0 0 1 3 1v2l-4 3Z"/>
        </svg> : <Sheets />}
  </span>;
}

export function Tool({ label, icon, onClick, pressed }: {
  label: string; icon: IconName | "follow"; onClick: () => void; pressed?: boolean;
}) {
  return <button type="button" className="cw-tool" aria-label={label} aria-pressed={pressed} data-tip={label} onClick={onClick}>
    {icon === "follow" ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M18.7 3.4 4.2 8.2c-2.1.7-1.9 3.3.1 3.8l6.2 1.6 1.6 6.2c.5 2 3.2 2.1 3.9 0L20.8 5c.4-1.2-.8-2.1-2.1-1.6Z"/>
    </svg> : <Icon name={icon} size={14} />}
  </button>;
}

export function useSize<T extends HTMLElement>(ref: RefObject<T | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth) setSize({ width: element.clientWidth, height: element.clientHeight });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));

export function Divider({ label, value, min, max, horizontal, onChange }: {
  label: string; value: number; min: number; max: number; horizontal?: boolean; onChange: (next: number | null) => void;
}) {
  const drag = useRef<{ position: number; value: number; scale: number } | null>(null);
  const update = (next: number) => onChange(clamp(next, min, max));
  return <div role="separator" className="cw-divider" tabIndex={0} aria-label={label}
    aria-orientation={horizontal ? "horizontal" : "vertical"} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
    onDoubleClick={() => onChange(null)}
    onPointerDown={event => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      const rect = event.currentTarget.getBoundingClientRect();
      drag.current = { position: horizontal ? -event.clientY : event.clientX, value, scale: (horizontal ? rect.height : rect.width) / 12 };
    }}
    onLostPointerCapture={() => { drag.current = null; }}
    onPointerMove={event => {
      const start = drag.current;
      if (!start) return;
      const position = horizontal ? -event.clientY : event.clientX;
      update(Math.round(start.value + (position - start.position) / start.scale));
    }}
    onKeyDown={event => {
      const delta = event.shiftKey ? 48 : 16;
      if (event.key === "Home") update(min);
      else if (event.key === "End") update(max);
      else if (event.key === (horizontal ? "ArrowUp" : "ArrowRight")) update(value + delta);
      else if (event.key === (horizontal ? "ArrowDown" : "ArrowLeft")) update(value - delta);
      else return;
      event.preventDefault();
    }} />;
}
