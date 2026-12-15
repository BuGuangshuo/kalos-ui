"use client";

import { useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { useFrame } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";
import type { Point, View } from "./data";
import { screen, snap } from "./geometry";
import "./comments.css";

export type FlowComment = Point & { id: string; text: string; author?: string };
export type CommentHandle = { place: (point: Point) => void; close: () => boolean };

const directions: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
};

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("").toUpperCase();
}

export function Comments({ ref, initial = [], view, author }: {
  ref: Ref<CommentHandle>;
  initial?: readonly FlowComment[];
  view: View;
  author: string;
}) {
  const { notify } = useFrame();
  const [items, setItems] = useState<readonly FlowComment[]>(initial);
  const [editor, setEditor] = useState<{ id: string; posted: boolean } | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const focusPin = useRef<string | null>(null);
  const prefix = useId();
  const next = useRef(0);
  const drag = useRef<{ pointer: number; x: number; y: number; start: Point; scale: number } | null>(null);
  const moved = useRef(false);

  function update(id: string, change: Partial<FlowComment>) {
    setItems(previous => previous.map(item => item.id === id ? { ...item, ...change } : item));
  }

  const dismiss = useCallback((restoreFocus = true) => {
    if (!editor) return false;
    if (restoreFocus) focusPin.current = editor.id;
    setItems(previous => previous.filter(item => item.id !== editor.id || item.text.trim()));
    setEditor(null);
    return true;
  }, [editor]);

  function remove(id: string, message: string) {
    setItems(previous => previous.filter(item => item.id !== id));
    setEditor(null);
    layer.current?.parentElement?.focus({ preventScroll: true });
    notify(message);
  }

  useImperativeHandle(ref, () => ({
    place(point) {
      dismiss(false);
      const id = `${prefix}-${next.current++}`;
      setItems(previous => [...previous, { id, x: snap(point.x), y: snap(point.y), author, text: "" }]);
      setEditor({ id, posted: false });
    },
    close: dismiss,
  }));

  useLayoutEffect(() => {
    const root = layer.current;
    if (!root || !focusPin.current) return;
    const pin = [...root.querySelectorAll<HTMLButtonElement>("[data-pin]")].find(el => el.dataset.pin === focusPin.current);
    (pin ?? root.parentElement)?.focus({ preventScroll: true });
    focusPin.current = null;
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !layer.current?.contains(event.target)) dismiss(false);
    };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [dismiss, editor]);

  return <div className="wf-comments" ref={layer}
    onPointerDown={event => event.stopPropagation()}
    onPointerMove={event => event.stopPropagation()}
    onPointerUp={event => event.stopPropagation()}
    onClick={event => event.stopPropagation()}
    onDoubleClick={event => event.stopPropagation()}
    onWheel={event => event.stopPropagation()}
    onKeyDown={event => {
      if (!editor) return;
      event.stopPropagation();
      if (event.key === "Escape" && !event.nativeEvent.isComposing) {
        event.preventDefault();
        dismiss();
      }
    }}>
    {items.map(item => {
      const { id, text } = item;
      const name = item.author || author;
      const open = editor?.id === id;
      const { zoom } = view;
      const { x, y } = screen({ x: item.x, y: item.y - 28 }, view);
      // Keep the controls reachable when a pin is close to a canvas edge.
      const left = open ? `clamp(6px, ${x}px, 100% - ${240 * zoom + 6}px)` : x;
      const top = open ? `clamp(6px, ${y}px, 100% - ${(editor.posted ? 150 : 114) * zoom + 6}px)` : y;
      return <div key={id} className="wf-comment-anchor" style={{ left, top, transform: `scale(${zoom})` }}>
        {open ? <div className="wf-comment" role="group" aria-label={`${name} 的评论`}>
          <div className="wf-comment-bar">
            <button type="button" className="wf-comment-author" aria-label={`收起 ${name} 的评论`} onClick={() => dismiss()}>
              <span className="wf-comment-pin">{initials(name)}</span>
              <b title={name} dir="auto">{name}</b>
              <small>刚刚</small>
            </button>
            <button type="button" className="ac-icon-btn wf-comment-action" aria-label={editor.posted ? "关闭评论" : "发送评论"}
              data-tip={editor.posted ? "关闭" : "发送"} disabled={!editor.posted && !text.trim()} onClick={() => dismiss()}>
              <Icon name={editor.posted ? "close" : "tick"} size={14} />
            </button>
          </div>
          <textarea aria-label="评论" placeholder="添加评论…" dir="auto" autoFocus rows={3} value={text}
            onChange={event => update(id, { text: event.target.value })}
            onKeyDown={event => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              if (text.trim()) dismiss();
            }} />
          {editor.posted && <div className="wf-comment-footer">
            <button type="button" className="wf-btn" onClick={() => remove(id, "评论已删除")}>删除</button>
            <button type="button" className="wf-btn wf-comment-resolve" onClick={() => remove(id, "评论已解决")}>解决</button>
          </div>}
        </div> : <button type="button" className="wf-comment-pin" data-pin={id} title={text}
          aria-label={`${name} 的评论：${text}`}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            moved.current = false;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, start: item, scale: zoom };
          }}
          onPointerMove={event => {
            const from = drag.current;
            if (!from || from.pointer !== event.pointerId) return;
            const dx = event.clientX - from.x, dy = event.clientY - from.y;
            if (!moved.current && Math.hypot(dx, dy) < 4) return;
            moved.current = true;
            update(id, { x: Math.round(from.start.x + dx / from.scale), y: Math.round(from.start.y + dy / from.scale) });
          }}
          onLostPointerCapture={() => { drag.current = null; }}
          onClick={event => {
            if (moved.current && event.detail) return;
            dismiss(false);
            setEditor({ id, posted: true });
          }}
          onKeyDown={event => {
            if (["Enter", " ", "Backspace", "Delete"].includes(event.key)) event.stopPropagation();
            const direction = directions[event.key];
            if (!direction) return;
            event.stopPropagation();
            event.preventDefault();
            const step = event.shiftKey ? 50 : 10;
            update(id, { x: item.x + direction.x * step, y: item.y + direction.y * step });
          }}>{initials(name)}</button>}
      </div>;
    })}
  </div>;
}
