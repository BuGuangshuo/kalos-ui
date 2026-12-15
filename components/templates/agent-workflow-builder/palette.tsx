"use client";

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Icon } from "../ai-chat-shell/icons";
import { groups, nodeMeta, type NodeType, type Point } from "./data";
import { NodeIcon } from "./icons";

type PaletteProps = {
  mobile: boolean;
  onClose: () => void;
  onAdd: (type: NodeType) => void;
  onDrag?: (event: PointerEvent, type: NodeType) => void;
  anchor?: Point;
};

export function Palette({ mobile, onClose, onAdd, onDrag, anchor }: PaletteProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<NodeType | null>(null);
  const [hint, setHint] = useState<{ text: string; y: number } | null>(null);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const query = search.trim().toLowerCase();
  const visible = (anchor ? groups.slice(1) : groups).map(group => ({
    ...group, items: group.items.filter(type => !query || (nodeMeta(type).label + type).toLowerCase().includes(query)),
  })).filter(group => group.items.length);
  const items = visible.flatMap(group => group.items);
  const current = active && items.includes(active) ? active : items[0];

  const picking = !!anchor;
  useLayoutEffect(() => {
    if (picking) root.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [picking]);

  const move = (event: KeyboardEvent) => {
    if (!items.length) return;
    if (event.key === "Enter" && anchor && event.target instanceof HTMLInputElement) {
      event.preventDefault();
      onAdd(current);
      return;
    }
    const index = items.indexOf(current);
    const keys: Record<string, number> = {
      ArrowDown: (index + 1) % items.length, ArrowUp: (index + items.length - 1) % items.length,
      Home: 0, End: items.length - 1,
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const next = items[keys[event.key]];
    setActive(next);
    const target = document.getElementById(`${id}-${next}`);
    if (!(event.target instanceof HTMLInputElement)) target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest" });
  };

  const list = <div className="wf-list" onScroll={() => setHint(null)} onPointerLeave={() => setHint(null)}>
    {visible.map(group => <div role="group" aria-label={group.title} className="wf-group" key={group.title}>
      <div className="wf-caption">{group.title}<span>{group.items.length}</span></div>
      {group.items.map(type => {
        const { label, description } = nodeMeta(type);
        return <button type="button" className="wf-item" id={`${id}-${type}`} key={type}
          tabIndex={current === type ? 0 : -1} onFocus={() => setActive(type)}
          data-active={anchor && active === type || undefined}
          onPointerEnter={event => {
            if (anchor) return setActive(type);
            if (mobile || event.buttons) return;
            const button = event.currentTarget;
            const frame = button.closest(".wf");
            if (!frame) return;
            const rect = frame.getBoundingClientRect();
            const y = (button.getBoundingClientRect().top - rect.top) * frame.clientHeight / rect.height;
            setHint({ text: description, y: y + 15 });
          }}
          onPointerLeave={() => setHint(null)}
          onPointerDown={event => {
            setHint(null);
            if (!mobile && !anchor) onDrag?.(event, type);
          }}
          onClick={() => onAdd(type)}>
          <span className="wf-item-icon"><NodeIcon type={type} size={15} /></span>
          <span>{label}{mobile && !anchor && <small>{description}</small>}</span>
        </button>;
      })}
    </div>)}
    {!items.length && <div role="status" className="wf-no-results">没有匹配的节点</div>}
  </div>;

  if (anchor) return <div ref={root} className="wf-picker" role="group" aria-label="选择后续节点"
    style={{ left: anchor.x, top: anchor.y }} onKeyDown={move}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) onClose(); }}>
    <div className="wf-search"><Icon name="search" size={15} />
      <input aria-label="搜索节点" value={search} placeholder="搜索节点…" onChange={event => {
        setSearch(event.target.value);
        setActive(null);
      }} />
    </div>
    {list}
  </div>;

  const content = <>
    <header className="wf-palette-title">{mobile ? "添加节点" : "节点"}
      <button type="button" className="ac-icon-btn" aria-label="关闭节点列表" onClick={onClose}><Icon name="close" size={14} /></button>
    </header>{list}
  </>;
  if (mobile) return <Dialog.Root open onOpenChange={open => { if (!open) onClose(); }}>
    <div ref={setContainer} />
    {container && <Dialog.Portal container={container}>
      <Dialog.Backdrop className="wf-palette-shade" />
      <Dialog.Popup className="wf-palette" ref={root} initialFocus={root} onKeyDown={move}
        aria-label="添加节点" aria-describedby={undefined}>{content}</Dialog.Popup>
    </Dialog.Portal>}
  </Dialog.Root>;
  return <>
    <aside className="wf-palette" aria-label="添加节点" onKeyDown={move}>{content}</aside>
    {hint && <div className="wf-hint" key={hint.text} role="tooltip" style={{ top: hint.y }}>{hint.text}</div>}
  </>;
}
