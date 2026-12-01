"use client";

import { Fragment, createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Menu } from "@base-ui/react/menu";
import { Icon, type IconName } from "./icons";

export type ShellTheme = "light" | "dark";
export const ShellThemeContext = createContext<ShellTheme>("light");
export const useShellTheme = () => useContext(ShellThemeContext);

export type MenuEntry = {
  label: string;
  icon?: IconName;
  logo?: ReactNode;
  description?: string;
  shortcut?: string;
  checked?: boolean;
  divider?: boolean;
  danger?: boolean;
  disabled?: boolean;
  submenu?: MenuEntry[];
  onSelect?: () => void;
};

export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");

/** One soft highlight glides between the rows, following the keyboard and the pointer. */
function useGlow() {
  const list = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const container = list.current;
    const marker = glow.current;
    if (!container || !marker) return;
    let shown = false;
    const align = () => {
      const row = container.querySelector<HTMLElement>(":scope > [data-highlighted]:not([data-disabled]), :scope > [role=group] > [data-highlighted]:not([data-disabled])");
      marker.style.opacity = row ? "1" : "0";
      if (!row) {
        shown = false;
        return;
      }
      // The first highlight appears in place; later ones glide.
      marker.style.transition = shown ? "" : "none";
      marker.style.height = `${row.offsetHeight}px`;
      marker.style.transform = `translateY(${row.offsetTop}px)`;
      marker.toggleAttribute("data-danger", row.hasAttribute("data-danger"));
      if (!shown) {
        void marker.offsetHeight;
        marker.style.transition = "";
      }
      shown = true;
    };
    align();
    const changes = new MutationObserver(align);
    changes.observe(container, { subtree: true, attributes: true, attributeFilter: ["data-highlighted"] });
    return () => changes.disconnect();
  }, []);
  return { list, glow };
}

function Tick() {
  return (
    <svg className="ac-menu-check" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path className="ac-menu-tick" pathLength={1} d="M5 14L8.5 17.5L19 6.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EntryContent({ entry, sub }: { entry: MenuEntry; sub?: boolean }) {
  return (
    <>
      {entry.logo ? <span className="ac-menu-icon" data-logo="">{entry.logo}</span> : entry.icon ? <span className="ac-menu-icon"><Icon name={entry.icon} size={15} /></span> : null}
      <span className="ac-menu-label" title={entry.label}>
        <span className="ac-menu-text">{entry.label}</span>
        {entry.description ? <small>{entry.description}</small> : null}
      </span>
      {entry.shortcut ? <kbd className="ac-menu-kbd">{entry.shortcut}</kbd> : null}
      {sub ? <span className="ac-menu-more"><Icon name="chevronRight" size={14} /></span> : null}
      {entry.checked ? <Tick /> : null}
    </>
  );
}

export function MenuRows({ items, theme }: { items: MenuEntry[]; theme: ShellTheme }) {
  const { list, glow } = useGlow();
  // Consecutive entries that carry a checked state behave as one radio group.
  const groups: { checkable: boolean; entries: MenuEntry[] }[] = [];
  for (const entry of items) {
    const checkable = entry.checked !== undefined && !entry.submenu;
    const last = groups.at(-1);
    if (last && last.checkable === checkable && !entry.divider) last.entries.push(entry);
    else groups.push({ checkable, entries: [entry] });
  }
  return (
    <div ref={list} className="ac-menu-list">
      <span ref={glow} className="ac-menu-glow" aria-hidden="true" />
      {groups.map((group, index) => {
        const rows = group.entries.map((entry) => {
          const shared = {
            className: "ac-menu-item",
            label: entry.label,
            "data-danger": entry.danger || undefined,
            "data-rich": entry.description ? "" : undefined,
            disabled: entry.disabled,
          };
          if (entry.submenu) {
            return (
              <Menu.SubmenuRoot key={entry.label}>
                <Menu.SubmenuTrigger {...shared}><EntryContent entry={entry} sub /></Menu.SubmenuTrigger>
                <Menu.Portal>
                  <Menu.Positioner side="right" align="start" sideOffset={4} alignOffset={-4} collisionPadding={8} className="ac-menu-positioner">
                    <Menu.Popup className="ac-layer ac-menu ac-submenu" data-theme={theme}>
                      <MenuRows items={entry.submenu} theme={theme} />
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.SubmenuRoot>
            );
          }
          if (group.checkable) {
            return (
              <Menu.RadioItem key={entry.label} value={entry.label} {...shared} onClick={() => !entry.disabled && entry.onSelect?.()}>
                <EntryContent entry={entry} />
              </Menu.RadioItem>
            );
          }
          return (
            <Menu.Item key={entry.label} {...shared} onClick={() => !entry.disabled && entry.onSelect?.()}>
              <EntryContent entry={entry} />
            </Menu.Item>
          );
        });
        const divider = group.entries[0].divider && index > 0 ? <Menu.Separator className="ac-menu-sep" /> : null;
        if (!group.checkable) {
          // Separators inside a plain run of rows keep their place.
          return (
            <Fragment key={index}>
              {divider}
              {rows.map((row, at) => (
                <Fragment key={at}>
                  {at > 0 && group.entries[at].divider ? <Menu.Separator className="ac-menu-sep" /> : null}
                  {row}
                </Fragment>
              ))}
            </Fragment>
          );
        }
        return (
          <Fragment key={index}>
            {divider}
            <Menu.RadioGroup value={group.entries.find((entry) => entry.checked)?.label ?? ""} className="ac-menu-radios">
              {rows}
            </Menu.RadioGroup>
          </Fragment>
        );
      })}
    </div>
  );
}

/** A menu opens with its checked row – or its first one – highlighted, however it was opened. */
const firstRow = (popup: HTMLElement | null) => {
  const rows = [...(popup?.querySelectorAll<HTMLElement>(":scope > .ac-menu-list > [role^=menuitem], :scope > .ac-menu-list > [role=group] > [role^=menuitem]") ?? [])].filter(
    (row) => !row.hasAttribute("data-disabled"),
  );
  return rows.find((row) => row.getAttribute("aria-checked") === "true") ?? rows[0];
};
/** After the popup has taken the focus itself, move it to that row. */
const highlightFirst = (popup: { current: HTMLElement | null }) =>
  requestAnimationFrame(() => requestAnimationFrame(() => firstRow(popup.current)?.focus({ preventScroll: true })));

/** Focus goes back to the trigger only when the chosen action didn't move it somewhere else. */
export const returnFocus = () => {
  const active = document.activeElement;
  return !active || active === document.body || !!active.closest(".ac-menu");
};

export function ShellMenu({
  trigger,
  items,
  side = "bottom",
  align = "start",
  title,
  header,
  className,
  open,
  onOpenChange,
}: {
  trigger: ReactElement;
  items: MenuEntry[];
  side?: "top" | "bottom" | "right";
  align?: "start" | "end";
  title?: string;
  header?: ReactNode;
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const theme = useShellTheme();
  const popup = useRef<HTMLDivElement>(null);
  return (
    <Menu.Root
      modal={false}
      open={open}
      onOpenChange={(next) => {
        onOpenChange?.(next);
        if (next) highlightFirst(popup);
      }}
    >
      <Menu.Trigger render={trigger} />
      <Menu.Portal>
        <Menu.Positioner
          side={side}
          align={align}
          sideOffset={side === "right" ? 12 : 6}
          collisionPadding={8}
          className="ac-menu-positioner"
        >
          <Menu.Popup ref={popup} className={cx("ac-layer ac-menu", className)} data-theme={theme} finalFocus={returnFocus}>
            {header}
            {title ? <div className="ac-menu-title">{title}</div> : null}
            <MenuRows items={items} theme={theme} />
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

type Point = { x: number; y: number; kind: string; back: HTMLElement | null };

/** A menu at the pointer – or under the focused element when it opens from the keyboard. */
export function useContextMenu() {
  const [point, setPoint] = useState<Point | null>(null);
  const open = (x: number, y: number, kind: string, back?: HTMLElement | null) =>
    setPoint({ x, y, kind, back: back ?? (document.activeElement as HTMLElement | null) });
  return {
    point,
    open,
    openOn: (element: HTMLElement | null, kind: string, back?: HTMLElement | null) => {
      const box = element?.getBoundingClientRect();
      if (box) open(box.left + Math.min(12, box.width / 2), box.top + Math.min(box.height, 26), kind, back);
    },
    close: () => setPoint(null),
  };
}

export function ContextMenu({ menu, label, items }: {
  menu: ReturnType<typeof useContextMenu>;
  label: string;
  items: (kind: string) => MenuEntry[];
}) {
  const point = menu.point;
  if (!point) return null;
  return <PointMenu key={`${point.x}:${point.y}:${point.kind}`} point={point} label={label} items={items(point.kind)} onClose={menu.close} />;
}

function PointMenu({ point, label, items, onClose }: { point: Point; label: string; items: MenuEntry[]; onClose: () => void }) {
  const theme = useShellTheme();
  const anchor = useMemo(
    () => ({ getBoundingClientRect: () => DOMRect.fromRect({ x: point.x, y: point.y, width: 0, height: 0 }) }),
    [point.x, point.y],
  );
  const back = useRef(point.back);
  const popup = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = highlightFirst(popup);
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const close = () => onClose();
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
    };
  }, [onClose]);
  return (
    <Menu.Root open modal={false} onOpenChange={(open) => !open && onClose()}>
      <Menu.Portal>
        <Menu.Positioner anchor={anchor} side="bottom" align="start" sideOffset={0} collisionPadding={6} className="ac-menu-positioner">
          <Menu.Popup
            ref={popup}
            className="ac-layer ac-menu ac-ctx"
            data-theme={theme}
            aria-label={label}
            finalFocus={() => (returnFocus() && back.current?.isConnected ? back.current : false)}
            onContextMenu={(event) => event.preventDefault()}
          >
            <MenuRows items={items} theme={theme} />
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

/** Country flags for the language menu. */
export function Flag({ code }: { code: "cn" | "gb" | "de" | "fr" | "es" }) {
  return (
    <svg className="ac-flag" viewBox="0 0 20 14" aria-hidden="true">
      {code === "cn" ? (
        <>
          <rect width="20" height="14" fill="#de2910" />
          <path d="m4 2 .6 1.8H6.5L5 4.9l.6 1.8L4 5.6 2.4 6.7 3 4.9 1.5 3.8h1.9Z" fill="#ffde00" />
          <circle cx="8" cy="2" r=".55" fill="#ffde00" />
          <circle cx="9.2" cy="3.4" r=".55" fill="#ffde00" />
          <circle cx="9.2" cy="5.2" r=".55" fill="#ffde00" />
          <circle cx="8" cy="6.5" r=".55" fill="#ffde00" />
        </>
      ) : null}
      {code === "de" ? (
        <>
          <rect width="20" height="4.67" fill="#1f1f1f" />
          <rect y="4.67" width="20" height="4.67" fill="#dd0000" />
          <rect y="9.33" width="20" height="4.67" fill="#ffce00" />
        </>
      ) : null}
      {code === "fr" ? (
        <>
          <rect width="6.67" height="14" fill="#002395" />
          <rect x="6.67" width="6.67" height="14" fill="#ffffff" />
          <rect x="13.33" width="6.67" height="14" fill="#ed2939" />
        </>
      ) : null}
      {code === "es" ? (
        <>
          <rect width="20" height="14" fill="#aa151b" />
          <rect y="3.5" width="20" height="7" fill="#f1bf00" />
        </>
      ) : null}
      {code === "gb" ? (
        <>
          <rect width="20" height="14" fill="#012169" />
          <path d="M0 0 20 14M20 0 0 14" stroke="#ffffff" strokeWidth="2.8" />
          <path d="M0 0 20 14M20 0 0 14" stroke="#c8102e" strokeWidth="1" />
          <path d="M10 0v14M0 7h20" stroke="#ffffff" strokeWidth="4.2" />
          <path d="M10 0v14M0 7h20" stroke="#c8102e" strokeWidth="2.4" />
        </>
      ) : null}
    </svg>
  );
}
