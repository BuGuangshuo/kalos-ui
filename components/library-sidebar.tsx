"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Search, ChevronDown, ArrowUpRight } from "lucide-react";
import { useNavigationHighlight } from "@/components/navigation-highlight";
import { Input } from "@/components/ui/input";
import { slidingHighlightClasses } from "@/components/ui/kalos-highlight";
import { filterLibraryItems, type LibraryType } from "@/components/library-items";
import { ComponentLinks, LibraryTypeTabs, useLibraryTab } from "@/components/library-type-nav";
import "./library-browser.css";
import { site } from "@/lib/site";
import { designSections } from "@/lib/docs-navigation";
import { cn } from "@/lib/utils";

const sidebarScrollPositions: Record<"components" | "docs", number | null> = { components: null, docs: null };

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}
const getHash = () => window.location.hash.slice(1);
const getServerHash = () => "";

function DesignSectionLinks({ active }: { active: boolean }) {
  const hash = useSyncExternalStore(subscribeHash, getHash, getServerHash);
  const SectionLink = active ? "a" : Link;
  return designSections.map(section => <SectionLink
    key={section.id}
    href={`/docs/tokens#${section.id}`}
    aria-current={active && (hash || designSections[0].id) === section.id ? "location" : undefined}
  >{section.title}</SectionLink>);
}
function MobileComponentNavigation({ active, activeType }: { active?: string; activeType?: LibraryType }) {
  const [tab, setTab] = useLibraryTab();
  const [query, setQuery] = useState("");
  const nav = useRef<HTMLElement>(null);
  return <details className="mobile-component-directory" onToggle={event => {
    if (!event.currentTarget.open || !nav.current) return;
    const selected = nav.current.querySelector<HTMLElement>('[aria-current="page"]');
    if (selected) nav.current.scrollTop += selected.getBoundingClientRect().top - nav.current.getBoundingClientRect().top - 36;
  }} onClick={event => {
    if ((event.target as HTMLElement).closest('a')) event.currentTarget.open = false;
  }}>
    <summary>组件目录 <ChevronDown size={14} aria-hidden="true" /></summary>
    <Input aria-label="搜索目录中的组件" placeholder="搜索组件…" value={query} onChange={event => setQuery(event.target.value)} />
    <LibraryTypeTabs value={tab} onChange={setTab} />
    <nav className="sidebar-navigation" ref={nav} aria-label="移动组件导航">
      <div className="sidebar-list"><ComponentLinks active={active} activeType={activeType} items={filterLibraryItems(query)} tab={tab} /></div>
    </nav>
  </details>;
}

export function LibrarySidebar({
  active,
  activeType,
  query,
  onQueryChange,
}: {
  active?: string;
  activeType?: LibraryType;
  query?: string;
  onQueryChange?: (value: string) => void;
}) {
  const [localQuery, setLocalQuery] = useState("");
  const term = query ?? localQuery;
  const isDocs =
    active === "docs" || active === "tokens" || active === "skills" || active === "registry" || active === "mcp" || active === "changelog";
  const scrollKey = isDocs ? "docs" : "components";
  const navigationRef = useRef<HTMLElement>(null);
  const { highlight, ...pointerHandlers } = useNavigationHighlight("a[href]:not(.sidebar-type)");
  useLayoutEffect(() => {
    const navigation = navigationRef.current;
    if (!navigation) return;
    const saved = sidebarScrollPositions[scrollKey];
    if (saved !== null) {
      navigation.scrollTop = saved;
      return;
    }
    const selected = navigation.querySelector<HTMLElement>('[aria-current="page"]');
    if (!selected) return;
    const viewport = navigation.getBoundingClientRect();
    const row = selected.getBoundingClientRect();
    if (row.bottom > viewport.bottom) navigation.scrollTop += row.bottom - viewport.bottom;
    else if (row.top < viewport.top) navigation.scrollTop -= viewport.top - row.top;
  }, [active, scrollKey]);
  const [tab, setTab] = useLibraryTab();
  const filtered = filterLibraryItems(term);
  return <>
    <aside className="library-sidebar">
      {!isDocs && (
        <div className="sidebar-search">
          <Search />
          <Input
            aria-label="搜索组件"
            placeholder="搜索组件…"
            value={term}
            onChange={(event) =>
              onQueryChange
                ? onQueryChange(event.target.value)
                : setLocalQuery(event.target.value)
            }
          />
        </div>
      )}
      {!isDocs && <div className="sidebar-tabs"><LibraryTypeTabs value={tab} onChange={setTab} /></div>}
      <nav
        ref={navigationRef}
        className="sidebar-navigation"
        aria-label={isDocs ? "文档导航" : "组件导航"}
        onScroll={event => { sidebarScrollPositions[scrollKey] = event.currentTarget.scrollTop; }}
        onClickCapture={event => { sidebarScrollPositions[scrollKey] = event.currentTarget.scrollTop; }}
      >
        <div ref={highlight} className={cn(slidingHighlightClasses, "navigation-highlight sidebar-list")} {...pointerHandlers}>
          {!isDocs ? (
            <ComponentLinks active={active} activeType={activeType} items={filtered} tab={tab} />
          ) : (
            <>
              <div className="sidebar-section">使用指南</div>
              <Link
                href="/docs/getting-started"
                aria-current={active === "docs" ? "page" : undefined}
              >
                快速开始
              </Link>
              <Link href="/docs/registry" aria-current={active === "registry" ? "page" : undefined}>注册表配置</Link>
              <Link href="/docs/mcp" aria-current={active === "mcp" ? "page" : undefined}>MCP 配置</Link>
              <Link href="/docs/skills" aria-current={active === "skills" ? "page" : undefined}>Skills</Link>
              <Link href="/docs/changelog" aria-current={active === "changelog" ? "page" : undefined}>更新日志</Link>
              <div className="sidebar-section">设计基础</div>
              <DesignSectionLinks active={active === "tokens"} />
              <div className="sidebar-section">资源</div>
              <Link href="/components">组件总览</Link>
              <a href={site.github} target="_blank" rel="noreferrer">
                GitHub 仓库 <ArrowUpRight />
              </a>
            </>
          )}
        </div>
      </nav>
    </aside>
    {!isDocs && active !== "overview" && <MobileComponentNavigation key={active} active={active} activeType={activeType} />}
  </>;
}
