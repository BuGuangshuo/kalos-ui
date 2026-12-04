"use client";
import Link from "next/link";
import { useEffect, useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { Blocks as BlocksIcon, Bot, Shapes, LayoutGrid } from "lucide-react";
import { KalosBadge } from "@/registry/kalos/kalos-badge";
import { KalosTooltip } from "@/registry/kalos/kalos-tooltip";
import { cn } from "@/lib/utils";
import { libraryTypes, typeHref, typeLabel, type LibraryType } from "@/components/library-items";
import type { libraryItems } from "@/components/library-items";
import { newComponentSlugs } from "@/lib/changelog-releases";

export type LibraryTab = "All" | LibraryType;
const tabs: LibraryTab[] = ["All", "Agent", "Blocks", "Components"];
let savedTab: LibraryTab = "All";

export function useLibraryTab() {
  const [tab, setTab] = useState<LibraryTab>(savedTab);
  useEffect(() => {
    savedTab = tab;
  }, [tab]);
  return [tab, setTab] as const;
}

const tabIcons = { All: LayoutGrid, Agent: Bot, Components: Shapes, Blocks: BlocksIcon } as const;
const SPRING_LAYOUT = { type: "spring", stiffness: 360, damping: 32, mass: 0.6 } as const;
const SPRING_PRESS = { type: "spring", stiffness: 500, damping: 30, mass: 0.6 } as const;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

function TypeTab({ tab, value, onChange }: { tab: LibraryTab; value: LibraryTab; onChange: (value: LibraryTab) => void }) {
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const Icon = tabIcons[tab];
  const active = tab === value;
  const fade = { duration: active ? 0.18 : 0.1, ease: EASE_OUT };
  return (
    <KalosTooltip content={typeLabel(tab)} side="bottom" open={!active && tooltipOpen} onOpenChange={setTooltipOpen}>
      <motion.button
        type="button"
        role="tab"
        aria-selected={active}
        aria-label={typeLabel(tab)}
        tabIndex={active ? 0 : -1}
        layout
        layoutDependency={value}
        transition={{ layout: SPRING_LAYOUT, scale: SPRING_PRESS }}
        whileTap={{ scale: 0.97 }}
        style={{ borderRadius: 9999 }}
        className={cn(
          "relative inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-start gap-0 overflow-hidden border-0 p-0 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground/40",
          active ? "bg-background text-foreground" : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground",
        )}
        onClick={() => { setTooltipOpen(false); onChange(tab); }}
      >
        <motion.span layout="position" layoutDependency={value} transition={SPRING_LAYOUT} aria-hidden="true" className="grid size-8 shrink-0 place-items-center">
          <Icon className="size-4" />
        </motion.span>
        <motion.span
          layout="position"
          layoutDependency={value}
          aria-hidden="true"
          initial={false}
          animate={{ opacity: active ? 1 : 0, filter: active ? "blur(0px)" : "blur(4px)" }}
          transition={{ layout: SPRING_LAYOUT, opacity: fade, filter: fade }}
          className={cn("inline-flex shrink-0 overflow-hidden whitespace-nowrap", active ? "w-auto pr-2" : "w-0")}
        >
          {typeLabel(tab)}
        </motion.span>
      </motion.button>
    </KalosTooltip>
  );
}

export function LibraryTypeTabs({ value, onChange }: { value: LibraryTab; onChange: (value: LibraryTab) => void }) {
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement) || target.getAttribute("role") !== "tab") return;
    const list = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const current = list.indexOf(target);
    const rtl = getComputedStyle(target).direction === "rtl";
    const next = event.key === "ArrowRight" ? current + (rtl ? -1 : 1)
      : event.key === "ArrowLeft" ? current + (rtl ? 1 : -1)
      : event.key === "Home" ? 0
      : event.key === "End" ? list.length - 1
      : null;
    if (next === null) return;
    event.preventDefault();
    const destination = list[(next + list.length) % list.length];
    destination.focus();
    destination.click();
  };
  return (
    <motion.section layoutRoot aria-label="组件类型" className="library-tabs-section bg-background" onKeyDown={onKeyDown}>
      <motion.div
        layout
        layoutDependency={value}
        transition={SPRING_LAYOUT}
        style={{ borderRadius: 9999 }}
        role="tablist"
        aria-label="组件分类"
        className="flex min-h-9 w-full items-center justify-between gap-1 rounded-full bg-muted p-0.5"
      >
        {tabs.map((tab) => <TypeTab key={tab} tab={tab} value={value} onChange={onChange} />)}
      </motion.div>
    </motion.section>
  );
}

export function ComponentLinks({
  active,
  activeType,
  items,
  tab,
}: {
  active?: string;
  activeType?: LibraryType;
  items: typeof libraryItems;
  tab: LibraryTab;
}) {
  const groups = libraryTypes
    .filter((type) => tab === "All" || tab === type)
    .map((type) => ({ type, group: items.filter((item) => item.type === type) }))
    .filter(({ group }) => group.length);
  return (
    <>
      {groups.map(({ type, group }) => (
        <div className="sidebar-group" key={type}>
          <Link
            className="sidebar-type"
            href={typeHref(type)}
            aria-current={activeType === type ? "page" : undefined}
          >
            {typeLabel(type)} <span>{group.length}</span>
          </Link>
          {group.map((item) => (
            <Link
              key={item.slug}
              href={`/components/${item.slug}`}
              aria-current={active === item.slug ? "page" : undefined}
            >
              <span>{item.english}</span>
              <small title={item.title}>{item.title}</small>
              {newComponentSlugs.has(item.slug) ? (
                <>
                  <KalosBadge tone="info" variant="ghost" size="sm" dot className="px-0!" aria-hidden="true" />
                  <span className="sr-only">新增组件</span>
                </>
              ) : null}
            </Link>
          ))}
        </div>
      ))}
      {groups.length === 0 ? <p className="sidebar-empty">没有匹配的组件</p> : null}
    </>
  );
}
