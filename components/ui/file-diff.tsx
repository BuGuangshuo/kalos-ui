"use client";
import "./file-diff.css";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "cn";
import { FileCode2, ChevronDown, Copy, Check, LoaderCircle } from "lucide-react";

// ── types ─────────────────────────────────────────────────────────────
export type FileDiffLineType = "added" | "removed" | "context";
export type FileDiffStatus = "streaming" | "complete";

export interface FileDiffLine {
  id: string;
  type?: FileDiffLineType;
  oldLine?: number;
  newLine?: number;
  content: string;
}

export interface FileDiffMessages {
  applying: string;
  applied: string;
  changes: string;
  copy: string;
  copied: string;
}

export interface FileDiffProps {
  file: React.ReactNode;
  lines: FileDiffLine[];
  status?: FileDiffStatus;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  collapseOnComplete?: boolean;
  maxHeight?: number;
  language?: "text" | "bash" | "diff" | "json" | "tsx" | "typescript";
  copyText?: string;
  onCopy?: () => void | Promise<void>;
  labels?: Partial<FileDiffMessages>;
  className?: string;
}

// ── default labels ─────────────────────────────────────────────────────
const DEFAULT_LABELS: FileDiffMessages = {
  applying: "应用中",
  applied: "已应用",
  changes: "处改动",
  copy: "复制",
  copied: "已复制",
};

// ── spring / easing constants ──────────────────────────────────────────
const SPRING_SWAP = { type: "spring", stiffness: 300, damping: 30 } as const;
const SPRING_PRESS = { type: "spring", stiffness: 400, damping: 28 } as const;
const LINE_IN = { duration: 0.18, ease: [0.0, 0.0, 0.58, 1.0] } as const;

// ── lang / tokenizer ───────────────────────────────────────────────────
type Lang = "js" | "json" | "bash" | "plain";
type TokenKind = "com" | "str" | "kw" | "num" | "fn" | "var" | "key" | "plain";
interface Token { kind: TokenKind; text: string }

const LANG_MAP: Record<string, Lang> = {
  ts: "js", tsx: "js", typescript: "js", js: "js", jsx: "js",
  json: "json", jsonc: "json",
  bash: "bash", sh: "bash", shell: "bash", zsh: "bash",
  diff: "plain", text: "plain",
};
function resolveLang(lang?: string): Lang {
  return LANG_MAP[lang?.toLowerCase() ?? ""] ?? "js";
}

const JS_KWS =
  "const|let|var|function|return|import|export|from|default|class|extends|" +
  "new|typeof|instanceof|if|else|for|while|do|switch|case|break|continue|" +
  "try|catch|finally|throw|async|await|void|null|undefined|true|false|this|" +
  "super|static|of|in|delete|yield";

const GRAMMARS: Record<Exclude<Lang, "plain">, RegExp> = {
  js: new RegExp(
    "(?<com>//[^\\n]*|/\\*[\\s\\S]*?\\*/)" +
    "|(?<str>`[^`\\\\]*(?:\\\\.[^`\\\\]*)*`|\"(?:[^\"\\\\]|\\\\.)*\"|'(?:[^'\\\\]|\\\\.)*')" +
    "|(?<fn>[a-zA-Z_$][\\w$]*(?=\\s*\\())" +
    `|(?<kw>\\b(${JS_KWS})\\b)` +
    "|(?<num>\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?n?\\b|0x[0-9a-fA-F]+)" +
    "|(?<var>[a-zA-Z_$][\\w$]*)", "gs"
  ),
  json: new RegExp(
    "(?<key>\"(?:[^\"\\\\]|\\\\.)*\"(?=\\s*:))" +
    "|(?<str>\"(?:[^\"\\\\]|\\\\.)*\")" +
    "|(?<kw>\\b(true|false|null)\\b)" +
    "|(?<num>-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)", "g"
  ),
  bash: new RegExp(
    "(?<com>#[^\\n]*)" +
    "|(?<str>\"(?:[^\"\\\\]|\\\\.)*\"|'[^']*')" +
    "|(?<kw>\\b(if|then|else|fi|for|in|do|done|while|export|echo|cd|rm|mv|cp|" +
    "mkdir|chmod|sudo|apt|brew|npm|pnpm|yarn|git|return|function)\\b)" +
    "|(?<num>\\b\\d+\\b)", "g"
  ),
};

function tokenizeLine(code: string, lang: Lang): Token[] {
  if (lang === "plain") return [{ kind: "plain", text: code }];
  const grammar = GRAMMARS[lang];
  grammar.lastIndex = 0;
  const tokens: Token[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = grammar.exec(code)) !== null) {
    if (m.index > last) tokens.push({ kind: "plain", text: code.slice(last, m.index) });
    const kind = (Object.keys(m.groups ?? {}).find((k) => m!.groups![k] != null) ?? "plain") as TokenKind;
    tokens.push({ kind, text: m[0] });
    last = m.index + m[0].length;
  }
  if (last < code.length) tokens.push({ kind: "plain", text: code.slice(last) });
  return tokens;
}

// ── copy helper ────────────────────────────────────────────────────────
async function writeToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const el = document.createElement("textarea");
  el.value = text;
  el.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0";
  document.body.appendChild(el);
  el.select();
  document.execCommand("copy");
  document.body.removeChild(el);
}

// ── diffstat ───────────────────────────────────────────────────────────
function Diffstat({ additions, removals }: { additions: number; removals: number }) {
  const total = additions + removals;
  if (!total) return null;
  const filled = Math.round((additions / total) * 5);
  return (
    <span className="file-diff__diffstat" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={cn(
            "file-diff__diffstat-block",
            i < filled ? "file-diff__diffstat-block--added" : "file-diff__diffstat-block--removed"
          )}
        />
      ))}
    </span>
  );
}

// ── token renderer ─────────────────────────────────────────────────────
function TokenSpan({ token }: { token: Token }) {
  if (token.kind === "plain") return <>{token.text}</>;
  return <span className={`file-diff__t-${token.kind}`}>{token.text}</span>;
}

// ── icon swap (crossfade between two icons) ────────────────────────────
function IconSwap({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <span className="file-diff__icon-swap">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={id}
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.7 }}
          transition={{ duration: 0.14 }}
          className="file-diff__icon-swap-inner"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// ── main component ─────────────────────────────────────────────────────
export function FileDiff({
  file,
  lines,
  status = "streaming",
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  collapseOnComplete = true,
  maxHeight = 220,
  language = "typescript",
  copyText,
  onCopy,
  labels: labelOverrides,
  className,
}: FileDiffProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const lang = resolveLang(language);
  const reduce = useReducedMotion() ?? false;

  // ── open state ─────────────────────────────────────────────────────
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const prevStatus = React.useRef<FileDiffStatus>(status);

  React.useEffect(() => {
    const prev = prevStatus.current;
    prevStatus.current = status;

    if (status === "streaming" && prev !== "streaming") {
      React.startTransition(() => {
        if (controlledOpen === undefined) setInternalOpen(true);
        else onOpenChange?.(true);
      });
    } else if (status === "complete" && prev === "streaming" && collapseOnComplete) {
      React.startTransition(() => {
        if (controlledOpen === undefined) setInternalOpen(false);
        else onOpenChange?.(false);
      });
    }
  }, [status, collapseOnComplete, controlledOpen, onOpenChange]);

  const handleToggle = React.useCallback(() => {
    const next = !isOpen;
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  }, [isOpen, controlledOpen, onOpenChange]);

  // ── copy ─────────────────────────────────────────────────────────
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = React.useCallback(async () => {
    if (!copyText && !onCopy) return;
    try {
      if (copyText) await writeToClipboard(copyText);
      await onCopy?.();
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1400);
    } catch {}
  }, [copyText, onCopy]);

  React.useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  // ── auto scroll ───────────────────────────────────────────────────
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const streaming = status === "streaming";

  React.useLayoutEffect(() => {
    if (!streaming || !isOpen) return;
    const el = scrollRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => {
      if (el.scrollHeight <= el.clientHeight) return;
      el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
    });
    return () => cancelAnimationFrame(raf);
  });

  // ── computed stats ────────────────────────────────────────────────
  const additions = React.useMemo(() => lines.filter(l => l.type === "added").length, [lines]);
  const removals = React.useMemo(() => lines.filter(l => l.type === "removed").length, [lines]);
  const totalChanges = additions + removals;
  const canCopy = Boolean(copyText || onCopy);

  // ── animated panel height ─────────────────────────────────────────
  const panelVariants = {
    open: { height: "auto", opacity: 1 },
    closed: { height: 0, opacity: 0 },
  };

  return (
    <div
      className={cn("file-diff", className)}
      data-state={status}
      aria-busy={streaming ? true : undefined}
    >
      {/* header button */}
      <button
        type="button"
        className="file-diff__header group"
        onClick={handleToggle}
        aria-expanded={isOpen}
      >
        <FileCode2 className="file-diff__file-icon" aria-hidden="true" />
        <span className="file-diff__filename" title={typeof file === "string" ? file : undefined}>
          {file}
        </span>

        {totalChanges > 0 && (
          <span className="file-diff__counts">
            <span className="file-diff__count file-diff__count--added">+{additions}</span>
            <span className="file-diff__count file-diff__count--removed">−{removals}</span>
            <Diffstat additions={additions} removals={removals} />
          </span>
        )}

        {/* status icon with crossfade */}
        <span className="file-diff__status-icon-wrap">
          <IconSwap id={streaming ? "streaming" : "complete"}>
            {streaming ? (
              <LoaderCircle
                className="file-diff__status-icon file-diff__status-icon--spinning"
                aria-label={labels.applying}
              />
            ) : (
              <Check
                className="file-diff__status-icon file-diff__status-icon--complete"
                aria-label={labels.applied}
              />
            )}
          </IconSwap>
        </span>

        <motion.span
          aria-hidden="true"
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : SPRING_SWAP}
          className="file-diff__chevron-wrap"
        >
          <ChevronDown className="file-diff__chevron" />
        </motion.span>
      </button>

      {/* animated diff panel */}
      <motion.div
        initial={false}
        animate={isOpen ? "open" : "closed"}
        variants={panelVariants}
        transition={reduce ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        style={{ overflow: "hidden" }}
      >
        <div className="file-diff__panel group/diff">
          {/* copy button */}
          {canCopy && (
            <div
              className={cn(
                "file-diff__copy-wrap",
                copied && "file-diff__copy-wrap--copied"
              )}
            >
              <motion.button
                type="button"
                className="file-diff__copy"
                aria-label={copied ? labels.copied : labels.copy}
                onClick={handleCopy}
                whileTap={reduce ? undefined : { scale: 0.95 }}
                transition={SPRING_PRESS}
              >
                <IconSwap id={copied ? "copied" : "copy"}>
                  {copied
                    ? <Check className={cn("file-diff__copy-icon", "file-diff__copy-icon--copied")} aria-hidden="true" />
                    : <Copy className="file-diff__copy-icon" aria-hidden="true" />
                  }
                </IconSwap>
                <span role="status" aria-live="polite" className="sr-only">
                  {copied ? labels.copied : ""}
                </span>
              </motion.button>
            </div>
          )}

          <div className="file-diff__surface">
            <div
              ref={scrollRef}
              className="file-diff__scroll"
              style={{ maxHeight }}
              aria-live="polite"
            >
              <div
                className="file-diff__lines"
                role="table"
                aria-label={typeof file === "string" ? file : undefined}
              >
                <span className="sr-only">{labels.changes}</span>
                <AnimatePresence initial={false}>
                  {lines.map((line) => {
                    const type = line.type ?? "context";
                    const tokens = tokenizeLine(line.content, lang);
                    return (
                      <motion.div
                        key={line.id}
                        role="row"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={LINE_IN}
                        className={cn(
                          "file-diff__line",
                          type === "added" && "file-diff__line--added",
                          type === "removed" && "file-diff__line--removed",
                        )}
                      >
                        <span role="cell" className="file-diff__ln" aria-hidden="true">
                          {line.oldLine ?? ""}
                        </span>
                        <span role="cell" className="file-diff__ln" aria-hidden="true">
                          {line.newLine ?? ""}
                        </span>
                        <span role="cell" className="file-diff__marker" aria-hidden="true">
                          {type === "added" ? "+" : type === "removed" ? "−" : ""}
                        </span>
                        <span role="cell" className="file-diff__code">
                          <code>
                            {tokens.map((tok, j) => (
                              <TokenSpan key={j} token={tok} />
                            ))}
                          </code>
                        </span>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
