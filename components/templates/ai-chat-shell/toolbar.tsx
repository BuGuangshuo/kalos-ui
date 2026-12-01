"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import { ShellMenu, type MenuEntry } from "./menu";

export const MOD = "⌘";
export const SHIFT = "⇧";
export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const keepSelection = (event: MouseEvent) => event.preventDefault();
const tools = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>("[data-tool]")].filter((element) => element.getClientRects().length > 0);

/** A polite live region; the same message twice is announced twice. */
export function useAnnounce() {
  const [message, setMessage] = useState("");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const announce = (text: string) => {
    setMessage("");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(text), 30);
  };
  const region = (
    <span className="ac-sr" role="status" aria-live="polite">
      {message}
    </span>
  );
  return [region, announce] as const;
}

type Tip = { text: string; keys?: string; x: number; y: number };

/** A row of tools: arrow keys move between them, a dark tip names each after a short hover. */
export function Toolbar({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const current = useRef(0);
  const timer = useRef(0);
  const [tip, setTip] = useState<Tip | null>(null);

  const rove = () => {
    const root = bar.current;
    if (!root) return;
    const list = tools(root);
    current.current = clamp(current.current, 0, Math.max(0, list.length - 1));
    root.querySelectorAll<HTMLElement>("[data-tool]").forEach((element) => (element.tabIndex = -1));
    if (list[current.current]) list[current.current].tabIndex = 0;
  };
  useLayoutEffect(rove);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    const element = tipRef.current;
    const root = bar.current;
    if (element && root && tip) element.style.left = `${clamp(tip.x - element.offsetWidth / 2, 4, root.clientWidth - element.offsetWidth - 4)}px`;
  }, [tip]);

  const show = (element: HTMLElement) => {
    const root = bar.current;
    if (!root || !element.dataset.tip || element.getAttribute("aria-expanded") === "true" || element.hasAttribute("data-popup-open")) {
      setTip(null);
      return;
    }
    const box = element.getBoundingClientRect();
    const frame = root.getBoundingClientRect();
    const scale = root.offsetWidth ? frame.width / root.offsetWidth : 1;
    setTip({
      text: element.dataset.tip,
      keys: element.dataset.keys,
      x: (box.left - frame.left + box.width / 2) / scale,
      y: (box.bottom - frame.top) / scale + 6,
    });
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setTip(null);
  };

  return (
    <div
      ref={bar}
      role="toolbar"
      aria-label={label}
      className={["ac-tb", className].filter(Boolean).join(" ")}
      onKeyDown={(event) => {
        const target = event.target as HTMLElement;
        if (event.key === "Escape") {
          hide();
          return;
        }
        const list = tools(bar.current!);
        const at = list.indexOf(target);
        const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        const next = step ? (at + step + list.length) % list.length : event.key === "Home" ? 0 : event.key === "End" ? list.length - 1 : -1;
        if (at < 0 || next < 0) return;
        event.preventDefault();
        current.current = next;
        rove();
        list[next].focus();
      }}
      onFocus={(event) => {
        const target = event.target as HTMLElement;
        const at = tools(bar.current!).indexOf(target);
        if (at >= 0) {
          current.current = at;
          rove();
        }
        if (at >= 0 && target.matches(":focus-visible")) show(target);
        else hide();
      }}
      onBlur={hide}
      onPointerOver={(event) => {
        const target = (event.target as HTMLElement).closest<HTMLElement>("[data-tip]");
        if (!target) return;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => show(target), tip ? 0 : 480);
      }}
      onPointerLeave={hide}
      onPointerDown={hide}
    >
      {children}
      {tip ? (
        <span ref={tipRef} className="ac-tip" aria-hidden="true" style={{ top: tip.y }}>
          {tip.text}
          {tip.keys ? <kbd>{tip.keys}</kbd> : null}
        </span>
      ) : null}
    </div>
  );
}

export function ToolButton({ icon, label, keys, pressed, disabled, onClick }: {
  icon: IconName;
  label: string;
  keys?: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="ac-tool"
      data-tool=""
      data-tip={label}
      data-keys={keys}
      aria-label={label}
      aria-pressed={pressed}
      aria-disabled={disabled || undefined}
      onMouseDown={keepSelection}
      onClick={() => !disabled && onClick()}
    >
      <Icon name={icon} size={16} />
    </button>
  );
}

/** A tool that opens a menu: its icon, an optional current value, a small chevron. */
export function ToolMenu({ icon, label, text, items, align = "start", after }: {
  icon: IconName;
  label: string;
  text?: string;
  items: MenuEntry[];
  align?: "start" | "end";
  /** Runs after any choice, e.g. to hand the focus back to the editor. */
  after?: () => void;
}) {
  return (
    <ShellMenu
      align={align}
      items={after ? items.map((item) => (item.onSelect ? { ...item, onSelect: () => (item.onSelect?.(), after()) } : item)) : items}
      trigger={
        <button
          type="button"
          className="ac-tool ac-tool--menu"
          data-tool=""
          data-tip={label}
          aria-label={text ? `${label}：${text}` : label}
          onMouseDown={keepSelection}
        >
          <Icon name={icon} size={16} />
          {text ? <span className="ac-tool-text">{text}</span> : null}
          <Icon name="chevronDown" size={12} />
        </button>
      }
    />
  );
}

/** Opening a context menu from the keyboard: the menu key or Shift+F10. */
export const isMenuKey = (event: { key: string; shiftKey: boolean }) => event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");

export const copyText = (text: string) => {
  try {
    navigator.clipboard?.writeText(text).catch(() => {});
  } catch {}
};

export const readText = async () => {
  try {
    return await navigator.clipboard.readText();
  } catch {
    return null;
  }
};
