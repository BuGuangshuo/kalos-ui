"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import { DocEditor, type DocContent } from "./doc-editor";
import { SheetEditor, type SheetMeta } from "./sheet";

export type Artifact = {
  updated?: string;
  doc?: DocContent;
  table?: string[][];
  sheet?: SheetMeta;
  code?: string;
};
export type Source = { id: string; title: string; source: string; mark: ReactNode; artifact?: string };
export type Tool = { id: string; label: string; icon: IconName; shortcut?: string };
export type WorkPage = { id: string; title: string; icon?: IconName; glyph?: ReactNode; content: ReactNode };
type Tab = { key: string; artifact?: string; from?: string; page?: string };

const extension = (name: string) => (name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "");
const isSheet = (name: string) => ["csv", "xls", "xlsx", "ods", "tsv"].includes(extension(name));
const isImage = (name: string) => ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"].includes(extension(name));
const isCode = (name: string) => ["json", "yaml", "yml", "js", "ts", "tsx", "jsx", "py", "sh", "toml", "sql", "css", "html"].includes(extension(name));

/** The tab's 14px glyph for a file. */
export const fileIcon = (name: string): IconName =>
  !extension(name) ? "folder" : isSheet(name) ? "sheet" : isImage(name) ? "image" : isCode(name) ? "code" : "note";

/** The coloured 12px glyph in front of a file: documents blue, sheets green, code orange, images pink. */
export function FileGlyph({ name }: { name: string }) {
  if (!extension(name)) {
    return (
      <svg className="ac-glyph" data-type="folder" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path d="M1.4 3.1c0-.72.58-1.3 1.3-1.3h1.72c.38 0 .73.19.94.5l.6.9h3.34c.72 0 1.3.58 1.3 1.3V6H1.4Z" fill="currentColor" />
        <path d="M1 6.95C.86 6.3 1.36 5.7 2.02 5.7h7.96c.66 0 1.16.6 1.02 1.25l-.5 2.4a1.3 1.3 0 0 1-1.27 1.05H2.77A1.3 1.3 0 0 1 1.5 9.35Z" fill="currentColor" opacity="0.45" />
      </svg>
    );
  }
  if (isSheet(name)) {
    return (
      <svg className="ac-glyph" data-type="sheet" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path d="M3.3 1h3.9L10 3.8v6.4c0 .72-.58 1.3-1.3 1.3H3.3c-.72 0-1.3-.58-1.3-1.3V2.3C2 1.58 2.58 1 3.3 1Z" fill="currentColor" opacity="0.45" />
        <path d="M7.2 1v1.8c0 .55.45 1 1 1H10Z" fill="currentColor" />
        <rect x="3.4" y="5.6" width="2.3" height="1.6" rx="0.4" fill="currentColor" />
        <rect x="6.3" y="5.6" width="2.3" height="1.6" rx="0.4" fill="currentColor" />
        <rect x="3.4" y="7.8" width="2.3" height="1.6" rx="0.4" fill="currentColor" />
        <rect x="6.3" y="7.8" width="2.3" height="1.6" rx="0.4" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg className="ac-glyph" data-type={isImage(name) ? "image" : isCode(name) ? "code" : "doc"} width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M3.3 1h3.9L10 3.8v6.4c0 .72-.58 1.3-1.3 1.3H3.3c-.72 0-1.3-.58-1.3-1.3V2.3C2 1.58 2.58 1 3.3 1Z" fill="currentColor" opacity="0.45" />
      <path d="M7.2 1v1.8c0 .55.45 1 1 1H10Z" fill="currentColor" />
      <path d="M4 6.6h4M4 8.6h2.6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

export type WorkArea = ReturnType<typeof useWorkArea>;

/** Tabs of the work area: a New tab, files the chat made and pages the screen adds. */
export function useWorkArea({ pages = [], artifacts = {}, initialTabs, sources, tools, loading = false }: {
  pages?: WorkPage[];
  artifacts?: Record<string, Artifact>;
  initialTabs?: string[];
  sources?: Source[];
  tools?: Tool[];
  loading?: boolean;
}) {
  // New tabs are numbered per work area, so the server and the browser agree on the first ones.
  type State = { tabs: Tab[]; active: string | null; next: number };
  const withTabs = (value: State, list: string[] = ["new"]): State => {
    let next = value.next;
    const tabs = list.flatMap((entry): Tab[] => {
      if (entry === "new") return [{ key: `n:${next++}` }];
      const page = pages.find((item) => item.id === entry);
      if (page) return [{ key: `p:${page.id}`, page: page.id }];
      return [{ key: `a:${entry}`, artifact: entry }];
    });
    return { tabs, active: tabs[0]?.key ?? null, next };
  };
  const [state, setState] = useState<State>(() => withTabs({ tabs: [], active: null, next: 0 }, initialTabs));
  const [reveal, setReveal] = useState(0);
  const [edits, setEdits] = useState<Record<string, Artifact>>({});
  const [memos, setMemos] = useState<Record<string, unknown>>({});
  const active = state.tabs.some((tab) => tab.key === state.active) ? state.active : (state.tabs[0]?.key ?? null);

  const open = (artifact: string, from?: string) => {
    const key = `a:${artifact}`;
    setState((value) => {
      const base = value.tabs.length ? value : withTabs(value);
      return { ...base, tabs: base.tabs.some((tab) => tab.key === key) ? base.tabs : [...base.tabs, { key, artifact, from }], active: key };
    });
    setReveal((value) => value + 1);
  };
  const show = (page: string) => {
    const key = `p:${page}`;
    setState((value) => ({ ...value, tabs: value.tabs.some((tab) => tab.key === key) ? value.tabs : [...value.tabs, { key, page }], active: key }));
    setReveal((value) => value + 1);
  };
  const openNew = () => {
    setState((value) => ({ tabs: [...value.tabs, { key: `n:${value.next}` }], active: `n:${value.next}`, next: value.next + 1 }));
    setReveal((value) => value + 1);
  };
  return {
    tabs: state.tabs,
    active,
    reveal,
    loading,
    sources,
    tools,
    page: (id: string) => pages.find((item) => item.id === id),
    artifact: (name: string): Artifact | undefined => edits[name] ?? artifacts[name],
    edited: (name: string) => name in edits,
    change: (name: string, value: Artifact) => setEdits((list) => ({ ...list, [name]: value })),
    memo: (name: string) => memos[name],
    setMemo: (name: string, value: unknown) => setMemos((list) => ({ ...list, [name]: value })),
    open,
    show,
    openNew,
    select: (key: string) => setState((value) => ({ ...value, active: key })),
    close: (key: string) =>
      setState((value) => {
        const at = value.tabs.findIndex((tab) => tab.key === key);
        if (at < 0) return value;
        const tabs = value.tabs.filter((tab) => tab.key !== key);
        return { ...value, tabs, active: value.active === key ? (tabs[Math.min(at, tabs.length - 1)]?.key ?? null) : value.active };
      }),
    reset: () => setState((value) => withTabs(value)),
    openIn: (key: string, artifact: string, from?: string) => {
      const target = `a:${artifact}`;
      setState((value) =>
        value.tabs.some((tab) => tab.key === target)
          ? { ...value, tabs: value.tabs.filter((tab) => tab.key !== key), active: target }
          : { ...value, tabs: value.tabs.map((tab) => (tab.key === key ? { key: target, artifact, from } : tab)), active: target },
      );
    },
  };
}

const WorkAreaContext = createContext<WorkArea | null>(null);
export const WorkAreaProvider = WorkAreaContext.Provider;
export const useWorkAreaContext = () => useContext(WorkAreaContext);
// A work page can return to the conversation when the panel is a mobile sheet.
export const DismissWorkSheet = createContext<() => void>(() => {});

function describe(area: WorkArea, tab: Tab): { title: string; label?: ReactNode; glyph: ReactNode } {
  if (tab.artifact !== undefined) {
    if (area.loading) {
      return { title: "加载中", label: <span className="ac-skel" style={{ width: 72, height: 8 }} />, glyph: <span className="ac-skel" style={{ width: 14, height: 14, borderRadius: 4 }} /> };
    }
    return { title: tab.artifact, glyph: <Icon name={fileIcon(tab.artifact)} size={14} /> };
  }
  if (tab.page !== undefined) {
    const page = area.page(tab.page);
    return { title: page?.title ?? tab.page, glyph: page?.glyph ?? <Icon name={page?.icon ?? "apps"} size={14} /> };
  }
  return { title: "新标签页", glyph: <Icon name="globe" size={14} /> };
}

export function WorkTabs({ area, label }: { area: WorkArea; label: string }) {
  const list = useRef<HTMLDivElement>(null);
  const keys = area.tabs.map((tab) => tab.key);
  const active = area.active ?? "";
  const [more, setMore] = useState(false);
  const focusNew = useRef(false);
  useEffect(() => {
    if (!focusNew.current) return;
    focusNew.current = false;
    list.current?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(active)}"]`)?.focus({ preventScroll: true });
  }, [active]);
  const focusTab = (key: string) => window.setTimeout(() => list.current?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(key)}"]`)?.focus({ preventScroll: true }));
  const close = (key: string, keyboard: boolean) => {
    const at = keys.indexOf(key);
    const rest = keys.filter((item) => item !== key);
    const next = key === active ? rest[Math.min(at, rest.length - 1)] : active;
    area.close(key);
    if (keyboard && next) focusTab(next);
  };
  useEffect(() => {
    const box = list.current;
    const tab = box?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(active)}"]`);
    if (!box || !tab) return;
    const rect = (tab.closest(".ac-tab-wrap") ?? tab).getBoundingClientRect();
    const frame = box.getBoundingClientRect();
    if (rect.left < frame.left) box.scrollLeft -= frame.left - rect.left + 8;
    else if (rect.right > frame.right - 16) box.scrollLeft += rect.right - frame.right + 24;
  }, [active, keys.length]);
  useLayoutEffect(() => {
    const box = list.current;
    if (!box) return;
    const measure = () => setMore(box.scrollWidth - box.clientWidth - box.scrollLeft > 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    box.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      box.removeEventListener("scroll", measure);
    };
  }, [keys.length]);
  return (
    <div className="ac-tabs">
      <div
        ref={list}
        className="ac-tablist"
        role="tablist"
        aria-label={label}
        data-more={more || undefined}
        onKeyDown={(event) => {
          const current = (document.activeElement as HTMLElement | null)?.dataset.tab ?? active;
          if (event.key === "Delete" || event.key === "Backspace") {
            event.preventDefault();
            close(current, true);
            return;
          }
          const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
          const at = keys.indexOf(current);
          const next = step ? keys[(at + step + keys.length) % keys.length] : event.key === "Home" ? keys[0] : event.key === "End" ? keys.at(-1) : undefined;
          if (next === undefined) return;
          event.preventDefault();
          area.select(next);
          focusTab(next);
        }}
      >
        {area.tabs.map((tab, index) => {
          const info = describe(area, tab);
          const on = tab.key === active;
          return (
            <span key={tab.key} className="ac-tab-wrap" data-on={on || undefined}>
              <button
                type="button"
                role="tab"
                id={`ac-tab-${index}`}
                aria-controls={on ? `ac-pane-${index}` : undefined}
                className="ac-tab"
                data-tab={tab.key}
                aria-selected={on}
                aria-keyshortcuts="Delete"
                tabIndex={on ? 0 : -1}
                title={info.title}
                onClick={() => area.select(tab.key)}
              >
                {info.glyph}
                <span className="ac-tab-name">{info.label ?? info.title}</span>
              </button>
              <button type="button" className="ac-tab-close" tabIndex={-1} aria-label={`关闭 ${info.title}`} onClick={() => close(tab.key, false)}>
                <Icon name="close" size={10} stroke={2.2} />
              </button>
            </span>
          );
        })}
      </div>
      <button
        type="button"
        className="ac-tab-new"
        aria-label="新标签页"
        title="新标签页"
        onClick={(event) => {
          focusNew.current = event.detail === 0;
          area.openNew();
        }}
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}

function NewTab({ tools = [], sources = [], onOpen }: { tools?: Tool[]; sources?: Source[]; onOpen: (source: Source) => void }) {
  const [query, setQuery] = useState("");
  return (
    <div className="ac-nt">
      <label className="ac-nt-address">
        <Icon name="search" size={14} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索或输入网址" aria-label="搜索或输入网址" />
      </label>
      <section className="ac-nt-section" aria-label="工具">
        <h3 className="ac-nt-label">工具</h3>
        {tools.length === 0 ? <p className="ac-nt-empty">还没有连接工具</p> : (
          <div className="ac-nt-list">
            {tools.map((tool) => (
              <div key={tool.id} className="ac-nt-row">
                <button type="button" className="ac-nt-open">
                  <span className="ac-nt-tile"><Icon name={tool.icon} size={15} /></span>
                  <span className="ac-nt-name" title={tool.label}>{tool.label}</span>
                  {tool.shortcut ? <kbd className="ac-nt-kbd">{tool.shortcut}</kbd> : null}
                </button>
                <button type="button" className="ac-nt-more" aria-label={`${tool.label} 的更多操作`}><Icon name="more" size={15} /></button>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="ac-nt-section" aria-label="推荐">
        <h3 className="ac-nt-label">推荐</h3>
        {sources.length === 0 ? <p className="ac-nt-empty">暂时没有推荐</p> : (
          <div className="ac-nt-list">
            {sources.map((source) => (
              <button key={source.id} type="button" className="ac-nt-row ac-nt-open ac-nt-source" onClick={() => onOpen(source)}>
                <span className="ac-nt-tile ac-nt-mark">{source.mark}</span>
                <span className="ac-nt-text">
                  <span className="ac-nt-name" title={source.title}>{source.title}</span>
                  <span className="ac-nt-meta" title={source.source}>{source.source}</span>
                </span>
                <span className="ac-nt-go"><Icon name="arrowUpRight" size={14} /></span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ArtifactSkeleton() {
  return (
    <div className="ac-loading ac-art-skel" role="status" aria-label="正在加载文件">
      <div className="ac-art-skel-head">
        <span className="ac-skel" style={{ width: 24, height: 24, borderRadius: 6 }} />
        <span className="ac-art-skel-name">
          <span className="ac-skel" style={{ width: 132, height: 10 }} />
          <span className="ac-skel" style={{ width: 56, height: 8 }} />
        </span>
      </div>
      <div className="ac-art-skel-body">
        {[100, 92, 96, 64, 0, 100, 88, 72].map((width, index) =>
          width ? <span key={index} className="ac-skel" style={{ width: `${width}%`, height: 10 }} /> : <span key={index} className="ac-art-skel-gap" />,
        )}
      </div>
    </div>
  );
}

function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

function ArtifactView({ area, name, from }: { area: WorkArea; name: string; from?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const width = useWidth(box);
  const artifact = area.artifact(name) ?? {};
  const meta = [from, artifact.updated].filter(Boolean) as string[];
  return (
    <div ref={box} className="ac-art">
      <header className="ac-art-head">
        <span className="ac-art-glyph" aria-hidden="true"><FileGlyph name={name} /></span>
        <span className="ac-art-title">
          <b title={name}>{name}</b>
          {meta.length ? (
            <span>
              {meta.map((item, index) => (
                <span key={index}>{index > 0 ? <i aria-hidden="true"> · </i> : null}{item}</span>
              ))}
            </span>
          ) : null}
        </span>
      </header>
      {artifact.doc ? (
        <DocEditor name={name} doc={artifact.doc} edited={area.edited(name)} width={width} onChange={(html) => area.change(name, { ...artifact, doc: { ...artifact.doc!, html } })} />
      ) : artifact.table ? (
        <SheetEditor
          name={name}
          table={artifact.table}
          meta={artifact.sheet}
          width={width}
          memo={area.memo(name)}
          onMemo={(value) => area.setMemo(name, value)}
          onChange={(table, sheet) => area.change(name, { ...artifact, table, sheet })}
        />
      ) : artifact.code !== undefined ? (
        <pre className="ac-art-code"><code>{artifact.code}</code></pre>
      ) : (
        <p className="ac-art-none">这个文件暂时无法预览。</p>
      )}
    </div>
  );
}

export function WorkPanes({ area }: { area: WorkArea }) {
  return (
    <>
      {area.tabs.map((tab, index) => {
        const on = tab.key === area.active;
        if (tab.page === undefined && !on) return null;
        return (
          <div key={tab.key} className="ac-pane" role="tabpanel" id={`ac-pane-${index}`} aria-labelledby={`ac-tab-${index}`} hidden={!on}>
            {tab.page !== undefined ? (
              area.page(tab.page)?.content
            ) : tab.artifact === undefined ? (
              <NewTab
                tools={area.tools}
                sources={area.sources}
                onOpen={(source) => {
                  if (source.artifact) area.openIn(tab.key, source.artifact, source.source);
                }}
              />
            ) : area.loading ? (
              <ArtifactSkeleton />
            ) : (
              <ArtifactView area={area} name={tab.artifact} from={tab.from} />
            )}
          </div>
        );
      })}
    </>
  );
}

/** Artifacts in a message: soft gray chips that open in the work area. */
export function FileChips({ names, onOpen }: { names: string[]; onOpen: (name: string) => void }) {
  const short = (name: string, max = 30) => {
    if (name.length <= max) return name;
    const tail = Math.min(12, Math.floor(max / 2.5));
    return `${name.slice(0, max - tail - 1).trimEnd()}…${name.slice(-tail)}`;
  };
  return (
    <div className="ac-files">
      {names.map((name) => (
        <button key={name} type="button" className="ac-file" title={name} onClick={() => onOpen(name)}>
          <FileGlyph name={name} />
          <span className="ac-file-name">{short(name)}</span>
        </button>
      ))}
    </div>
  );
}
