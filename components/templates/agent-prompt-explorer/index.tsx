"use client";
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Zap, LoaderCircle } from "lucide-react";
import { AppShell, ChatFrame, useFrame, SETUP, type NavItem } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";
import { useTemplateMode } from "../template-mode-context";
import { Choices, Keywords, Results } from "./lists";
import * as demo from "./data";
import type { Keyword, Analysis } from "./data";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/side-cards.css";
import "../ai-chat-shell/workspace.css";
import "./colors.css";
import "./screen.css";

const nav: NavItem[] = [
  { label: "概览", icon: "grid" },
  { label: "答案引擎洞察", icon: "sparkles", glyph: <Zap size={16} strokeWidth={1.5} /> },
  { label: "我的网站", icon: "globe" },
  { label: "对话", icon: "chat" },
  { label: "行动", icon: "target" },
];
const setup = [
  SETUP[0],
  {
    id: "explore",
    title: "探索提示词",
    tasks: [
      { id: "query", label: "分析第一个提示词" },
      { id: "bulk", label: "批量分析提示词" },
      { id: "trend", label: "查看关键词趋势" },
    ],
  },
  SETUP[2],
];
export type PromptExplorerProps = {
  title?: ReactNode;
  workspace?: string;
  className?: string;
  popular?: Keyword[];
  rising?: Keyword[];
  falling?: Keyword[];
  prompts?: Keyword[];
  onNavigate?: (label: string) => void;
  onAnalyse?: (prompts: string[], mode: "keyword" | "url") => Analysis[] | Promise<Analysis[]>;
  loading?: boolean;
  empty?: boolean;
};
function Explorer({
  title,
  workspace = "Kalos UI",
  popular = demo.popular,
  rising = demo.rising,
  falling = demo.falling,
  prompts = demo.prompts,
  onNavigate,
  onAnalyse,
  loading,
  empty,
}: PromptExplorerProps) {
  const { notify } = useFrame();
  const { mode } = useTemplateMode();
  const [page, setPage] = useState("对话");
  const [url, setUrl] = useState(false);
  const [bulk, setBulk] = useState(false);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<{ rows: Analysis[]; run: number }>({ rows: [], run: 0 });
  const field = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const lines = value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const query = (bulk ? value.split("\n").at(-1)! : value).trim().toLowerCase();
  const suggestions =
    url || !query
      ? []
      : prompts
          .filter((row) => row.text.toLowerCase().includes(query))
          .sort((a, b) => Number(b.text.toLowerCase().startsWith(query)) - Number(a.text.toLowerCase().startsWith(query)))
          .slice(0, 5);
  const matches = open ? suggestions : [];
  const active = index < matches.length ? index : 0;
  useLayoutEffect(() => {
    const el = field.current!;
    el.style.height = "0px";
    el.style.height = Math.min(156, Math.max(bulk ? 78 : 58, el.scrollHeight)) + "px";
  }, [value, bulk]);
  async function analyse(text = value) {
    setOpen(false);
    if (busy) return;
    const inputs = (bulk ? text.split("\n") : [text]).map((s) => s.trim()).filter(Boolean);
    if (!inputs.length) {
      notify(url ? "请先输入网页地址" : "请先输入提示词");
      field.current?.focus();
      return;
    }
    setBusy(true);
    try {
      const rows = onAnalyse
        ? await onAnalyse(inputs, url ? "url" : "keyword")
        : inputs.map((t) => demo.sample(t, prompts, workspace));
      setResults((prev) => ({ rows, run: prev.run + 1 }));
      if (!rows.length) notify("没有分析结果");
    } catch {
      notify("分析失败，请重试");
    } finally {
      setBusy(false);
    }
  }
  function pick(text: string) {
    const next = bulk ? value.slice(0, value.lastIndexOf("\n") + 1) + text : text;
    setValue(next);
    setIndex(0);
    field.current?.focus();
    setOpen(false);
    void analyse(next);
  }
  return (
    <AppShell
      workspace={workspace}
      active={page}
      nav={nav}
      setup={setup}
      onNavigate={(label) => {
        setPage(label);
        if (onNavigate) onNavigate(label);
        else notify(label);
      }}
    >
      <div className="pe-body">
        <section className="pe-hero">
          <div className="pe-light" aria-hidden>
            <i />
            <i />
            <i />
          </div>
          <h1>
            {title ?? (
              <>
                看看大家都在问
                <br />
                ChatGPT 什么问题
              </>
            )}
          </h1>
          <div className="pe-box" data-open={!!matches.length}>
            <textarea
              ref={field}
              rows={1}
              spellCheck={false}
              aria-keyshortcuts="Enter ArrowDown ArrowUp Escape Control+Enter Meta+Enter"
              role="combobox"
              aria-label={url ? "网页地址" : bulk ? "每行一条提示词" : "提示词或关键词"}
              aria-autocomplete="list"
              aria-expanded={!!matches.length}
              aria-controls={matches.length ? id : undefined}
              aria-activedescendant={matches.length ? id + "-" + active : undefined}
              placeholder={url ? "粘贴网页地址，查看它回答了哪些问题" : bulk ? "每行输入一条提示词…" : "输入提示词或关键词…"}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setOpen(true);
                setIndex(0);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setOpen(false)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "Escape") {
                  setOpen(false);
                  return;
                }
                if ((e.key === "ArrowDown" || e.key === "ArrowUp") && suggestions.length) {
                  e.preventDefault();
                  const count = suggestions.length;
                  setOpen(true);
                  setIndex(((open ? active : e.key === "ArrowUp" ? 0 : -1) + count + (e.key === "ArrowUp" ? -1 : 1)) % count);
                  return;
                }
                if (e.key !== "Enter") return;
                if (bulk && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  void analyse();
                } else if (matches.length) {
                  e.preventDefault();
                  pick(matches[active].text);
                } else if (!bulk) {
                  e.preventDefault();
                  void analyse();
                }
              }}
            />
            <div className="pe-bar">
              <Choices
                label="分析对象"
                value={Number(url)}
                onChange={(i) => {
                  setUrl(!!i);
                  setOpen(false);
                }}
                items={[
                  ["提示词和关键词", <Icon key="search" name="search" size={15} />],
                  ["网页地址", <Icon key="link" name="link" size={15} />],
                ]}
              />
              {bulk && <span>{lines.length} 条提示词</span>}
              <button className="pe-bulk" role="switch" aria-checked={bulk} disabled={url} onClick={() => setBulk(!bulk)}>
                <i />
                批量分析
              </button>
              <button className="pe-submit" disabled={busy} aria-busy={busy} onClick={() => void analyse()}>
                {busy && <LoaderCircle className="ac-spin" size={14} />}分析
              </button>
            </div>
            {matches.length > 0 && (
              <div className="pe-options" role="listbox" aria-label="相关搜索" id={id} onMouseDown={(e) => e.preventDefault()}>
                <p>相关搜索</p>
                {matches.map((row, i) => {
                  const pos = row.text.toLowerCase().indexOf(query);
                  return (
                    <div
                      role="option"
                      key={row.text}
                      aria-selected={active === i}
                      id={id + "-" + i}
                      onMouseMove={() => setIndex(i)}
                      onClick={() => pick(row.text)}
                    >
                      <span>
                        {row.text.slice(0, pos)}
                        <strong>{row.text.slice(pos, pos + query.length)}</strong>
                        {row.text.slice(pos + query.length)}
                      </span>
                      <span>{demo.compact(row.volume)}</span>
                      <span className="pe-delta" data-down={row.change < 0}>
                        {row.change < 0 ? "−" : "+"}
                        {demo.compact(row.change)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
        {results.rows.length > 0 && (
          <Results
            key={results.run}
            rows={results.rows}
            clear={() => {
              setResults({ ...results, rows: [] });
              field.current?.focus();
              setOpen(false);
            }}
          />
        )}
        <Keywords
          popular={popular}
          rising={rising}
          falling={falling}
          loading={loading ?? mode === "loading"}
          empty={empty ?? mode === "empty"}
          pick={pick}
        />
      </div>
    </AppShell>
  );
}
export function KalosAgentPromptExplorer({ className = "", ...props }: PromptExplorerProps = {}) {
  return (
    <ChatFrame className={"pe-screen " + className}>
      <Explorer {...props} />
    </ChatFrame>
  );
}
