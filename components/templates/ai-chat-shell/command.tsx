"use client";

import { memo, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { AssistantStar, CalendarLogo, ClickUpLogo, GmailLogo, HubSpotLogo, NotionLogo, SlackLogo } from "./brand";
import { Icon, type IconName } from "./icons";
import { useShellTheme } from "./menu";

export type Command = {
  id: string;
  label: string;
  hint?: string;
  logo?: ReactNode;
  icon?: ReactNode;
  keys?: string[];
  keywords?: string;
};
export type CommandGroup = { id: string; label: string; commands: Command[] };

/* Thin line glyphs drawn at 1.1, like the search field's own magnifier */
const line = (d: string) => (
  <svg className="ac-cmc-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
);
const glyphs = {
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4",
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0M19 8v4M17 10h4",
  upload: "M12 16V4M7 9l5-5 5 5M5 20h14",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
};

export function baseCommands(dark: boolean): CommandGroup[] {
  return [
    {
      id: "suggestions",
      label: "推荐",
      commands: [
        { id: "email", label: "写一封邮件", hint: "Gmail", logo: <GmailLogo />, keywords: "mail" },
        { id: "ask", label: "询问助手", hint: "摘要、草稿与解答", logo: <AssistantStar />, keywords: "ai" },
        { id: "task", label: "创建任务", hint: "ClickUp", logo: <ClickUpLogo />, keywords: "todo" },
        { id: "crm", label: "添加客户联系人", hint: "HubSpot", logo: <HubSpotLogo />, keywords: "contact" },
        { id: "meet", label: "安排会议", hint: "Google Calendar", logo: <CalendarLogo />, keywords: "calendar" },
      ],
    },
    {
      id: "share",
      label: "分享",
      commands: [
        { id: "slack", label: "发布动态", hint: "#团队动态", logo: <SlackLogo /> },
        { id: "notion", label: "保存为页面", hint: "Notion · 会议记录", logo: <NotionLogo />, keywords: "doc wiki" },
      ],
    },
    {
      id: "general",
      label: "通用",
      commands: [
        { id: "new-doc", label: "新建文档", icon: line(glyphs.doc), keys: ["N"] },
        { id: "invite", label: "邀请同事", icon: line(glyphs.person), keys: ["I"] },
        { id: "upload", label: "上传文件", icon: line(glyphs.upload), keys: ["U"] },
        { id: "theme", label: dark ? "切换至浅色模式" : "切换至深色模式", icon: line(dark ? glyphs.sun : glyphs.moon), keywords: "theme appearance 主题 外观", keys: ["⇧", "D"] },
      ],
    },
  ];
}

export const goCommands = (targets: { label: string; icon: IconName }[]): CommandGroup => ({
  id: "go",
  label: "前往",
  commands: targets.map((target, index) => ({
    id: `go:${index}:${target.label}`,
    label: target.label,
    icon: <Icon name={target.icon} size={16} />,
  })),
});

const fold = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function Highlight({ text, query }: { text: string; query: string }) {
  const at = query ? fold(text).indexOf(fold(query)) : -1;
  if (at < 0 || fold(text).length !== text.length) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  );
}

type Row = Command & { key: string; n: number };

const CommandRow = memo(function CommandRow({ row, domId, selected, query, mod, onMove, onRun }: {
  row: Row;
  domId: string;
  selected: boolean;
  query: string;
  mod: string;
  onMove: (row: Row) => void;
  onRun: (row: Row) => void;
}) {
  const keys = row.n ? [mod, String(row.n)] : row.keys;
  return (
    <button
      id={domId}
      data-key={row.key}
      type="button"
      role="option"
      aria-selected={selected}
      className="ac-cmc-item"
      tabIndex={-1}
      onMouseMove={() => onMove(row)}
      onClick={() => onRun(row)}
    >
      {row.logo ? <span className="ac-cmc-logo">{row.logo}</span> : <span className="ac-cmc-icon">{row.icon}</span>}
      <span className="ac-cmc-text">
        <span className="ac-cmc-name" title={row.label}><Highlight text={row.label} query={query} /></span>
        {row.hint ? <span className="ac-cmc-hint" title={row.hint}><Highlight text={row.hint} query={query} /></span> : null}
      </span>
      {keys ? (
        <span className="ac-cmc-keys" aria-hidden="true">
          {keys.map((key, index) => <kbd key={index}>{key}</kbd>)}
        </span>
      ) : null}
    </button>
  );
});

function CommandList({ groups, onRun, onClose }: { groups: CommandGroup[]; onRun: (id: string, query: string) => void; onClose: () => void }) {
  const domId = "ac-cmc";
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [pill, setPill] = useState<{ y: number; h: number } | null>(null);
  const [lit, setLit] = useState(true);
  const [height, setHeight] = useState(0);
  const scrollNext = useRef(false);
  const mod = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
  const term = query.trim();

  const shown = useMemo(() => {
    const needle = fold(term);
    const result = groups
      .map((group, gi) => ({
        key: `g${gi}`,
        label: group.label,
        rows: group.commands
          .filter((command) => !needle || fold(`${command.label} ${command.hint ?? ""} ${command.keywords ?? ""}`).includes(needle))
          .map((command, ci): Row => ({ ...command, key: `${gi}-${ci}`, n: group.id === "suggestions" && ci < 5 ? 0 : 0 })),
      }))
      .filter((group) => group.rows.length);
    const suggestions = result.find((group) => groups[Number(group.key.slice(1))]?.id === "suggestions");
    suggestions?.rows.forEach((row, index) => { if (index < 5) row.n = index + 1; });
    if (needle && groups.some(group => group.commands.some(command => command.id === "ask"))) {
      result.unshift({
        key: "ask",
        label: "助手",
        rows: [{ id: "ask-about", key: "ask", n: 0, label: `向助手询问“${term}”`, logo: <AssistantStar /> }],
      });
    }
    return result;
  }, [groups, term]);
  const rows = useMemo(() => shown.flatMap((group) => group.rows), [shown]);
  const selected = rows.find((row) => row.key === selectedKey) ?? rows[0];

  useLayoutEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>(`[data-key="${selected?.key}"]`);
    if (!box || !row) {
      setPill(null);
      return;
    }
    setPill({ y: row.offsetTop, h: row.offsetHeight });
    if (!scrollNext.current) return;
    scrollNext.current = false;
    const label = row.previousElementSibling?.classList.contains("ac-cmc-label") ? (row.previousElementSibling as HTMLElement).offsetHeight : 0;
    const top = row.offsetTop - 8 - label;
    const bottom = row.offsetTop + row.offsetHeight + 8;
    if (top < box.scrollTop) box.scrollTop = top;
    else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight;
  }, [selected?.key, rows.length]);

  useLayoutEffect(() => {
    const box = list.current;
    const content = inner.current;
    if (!box || !content) return;
    const measure = () => {
      const style = getComputedStyle(box);
      const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const max = parseFloat(style.maxHeight) || Infinity;
      setHeight(Math.min(content.offsetHeight + padding, max));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const run = (row: Row) => onRun(row.key === "ask" ? "ask" : row.id, term);
  const step = (by: number) => {
    if (!rows.length || !selected) return;
    scrollNext.current = true;
    setLit(true);
    const at = rows.findIndex((row) => row.key === selected.key);
    setSelectedKey(rows[(at + by + rows.length) % rows.length].key);
  };
  const onMove = (row: Row) => {
    setLit(true);
    if (row.key !== selected?.key) setSelectedKey(row.key);
  };

  return (
    <div className="ac-cmc">
      <div className="ac-cmc-card">
        <label className="ac-cmc-search">
          <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7.25" cy="7.25" r="4.75" /><path d="m13.5 13.5-2.9-2.9" /></svg>
          <input
            ref={input}
            value={query}
            placeholder="输入命令或搜索…"
            aria-label="命令"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${domId}-list`}
            aria-activedescendant={selected ? `${domId}-${selected.key}` : undefined}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedKey(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                step(event.key === "ArrowDown" ? 1 : -1);
              } else if (event.key === "Enter" && selected) {
                event.preventDefault();
                run(selected);
              } else if (event.key === "Tab" && shown.length > 1) {
                event.preventDefault();
                const at = shown.findIndex((group) => group.rows.some((row) => row.key === selected?.key));
                const next = event.shiftKey ? (at <= 0 ? shown.length - 1 : at - 1) : (at + 1) % shown.length;
                scrollNext.current = true;
                setLit(true);
                setSelectedKey(shown[next].rows[0].key);
              } else if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                if (query) setQuery("");
                else onClose();
              } else if ((event.metaKey || event.ctrlKey) && /^[1-5]$/.test(event.key)) {
                const target = rows.filter((row) => row.n)[Number(event.key) - 1];
                if (target) {
                  event.preventDefault();
                  run(target);
                }
              }
            }}
          />
          <kbd className="ac-cmc-enter" aria-hidden="true">
            <svg viewBox="0 0 16 16"><path d="M12.5 4v3a2 2 0 0 1-2 2h-7M6 6.5 3.5 9 6 11.5" /></svg>
          </kbd>
        </label>
        <div
          ref={list}
          id={`${domId}-list`}
          className="ac-cmc-list"
          role="listbox"
          aria-label="命令"
          style={height ? { height } : undefined}
          onMouseLeave={() => setLit(false)}
        >
          {pill ? (
            <span className="ac-cmc-pill" data-lit={lit || undefined} style={{ transform: `translateY(${pill.y}px)`, height: pill.h }} aria-hidden="true" />
          ) : null}
          <div ref={inner}>
            {!shown.length && <div className="ac-cmc-label" role="status">没有匹配的结果</div>}
            {shown.map((group) => (
              <div key={group.key} role="group" aria-label={group.label} className="ac-cmc-group">
                {group.key !== "ask" ? <span className="ac-cmc-label">{group.label}</span> : null}
                {group.rows.map((row) => (
                  <CommandRow
                    key={row.key}
                    row={row}
                    domId={`${domId}-${row.key}`}
                    selected={row.key === selected?.key}
                    query={term}
                    mod={mod}
                    onMove={onMove}
                    onRun={run}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <footer className="ac-cmc-foot">
          <span className="ac-cmc-tip"><kbd>Tab</kbd> 在分组间切换</span>
          <span className="ac-cmc-foot-right">
            <span className="ac-cmc-keys"><kbd>{mod}</kbd><kbd>K</kbd></span>
            打开搜索
          </span>
        </footer>
      </div>
    </div>
  );
}

export function CommandDialog({ open, onOpenChange, container, groups, onRun }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  container: RefObject<HTMLElement | null>;
  groups: CommandGroup[];
  onRun: (id: string, query: string) => void;
}) {
  const theme = useShellTheme();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal container={container}>
        <Dialog.Backdrop className="ac-cmd-backdrop" />
        <Dialog.Viewport className="ac-cmd-viewport">
          <Dialog.Popup className="ac-layer ac-cmd-popup" data-theme={theme} aria-label="搜索">
            <Dialog.Title className="ac-sr">搜索</Dialog.Title>
            <CommandList groups={groups} onRun={(id, query) => onRun(id, query)} onClose={() => onOpenChange(false)} />
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
