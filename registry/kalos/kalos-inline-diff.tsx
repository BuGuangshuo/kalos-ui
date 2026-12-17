"use client";

import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";
import {
  inlineDiffCss,
  inlineDiffHref,
} from "@/components/ui/kalos-inline-diff-styles";

export type DiffSegment =
  | { type: "equal"; text: string }
  | { type: "change"; remove: string; insert: string };
export type InlineDiffHandle = {
  highlight(index: number | null): void;
  accept(index: number): void;
  reject(index: number): void;
  acceptAll(): void;
  rejectAll(): void;
  undo(): void;
  reset(): void;
};
export type InlineDiffProps = {
  original?: string;
  suggested?: string;
  changes?: readonly DiffSegment[];
  label?: string;
  ref?: Ref<InlineDiffHandle>;
  className?: string;
  onChange?: (text: string) => void;
  onDone?: (text: string) => void;
};

function words(text: string) {
  return (
    text.match(
      /\p{Script=Han}|(?:(?!\p{Script=Han})[\p{L}\p{M}\p{N}])+|\s+|./gu,
    ) ?? []
  );
}

// Keep whitespace for exact reconstruction, but don't split a rewrite at every shared space.
export function diffWords(original: string, suggested: string): DiffSegment[] {
  const a = words(original),
    b = words(suggested);
  const result: DiffSegment[] = [];
  function equal(text: string) {
    if (!text) return;
    const last = result.at(-1);
    if (last?.type === "equal") last.text += text;
    else result.push({ type: "equal", text });
  }
  let i = 0,
    j = 0,
    m = a.length,
    n = b.length;
  while (i < m && a[i] === b[j]) {
    equal(a[i++]);
    j++;
  }
  while (m > i && n > j && a[m - 1] === b[n - 1]) {
    m--;
    n--;
  }
  // Bound the alignment table for long rewrites. The common prefix and suffix are retained.
  const start = i,
    offset = j;
  const small = (m - i) * (n - j) <= 2_000_000 && m > i && n > j;
  const rows = small
    ? Array.from({ length: m - i + 1 }, () => new Uint32Array(n - j + 1))
    : [];
  for (let x = rows.length - 2; x >= 0; x--) {
    for (let y = n - offset - 1; y >= 0; y--) {
      const word = a[start + x];
      rows[x][y] =
        word === b[offset + y]
          ? rows[x + 1][y + 1] + (word.trim() ? 10 : 1)
          : Math.max(rows[x + 1][y], rows[x][y + 1]);
    }
  }
  while (i < m || j < n) {
    if (i < m && j < n && a[i] === b[j]) {
      equal(a[i++]);
      j++;
      continue;
    }
    const from = i,
      to = j;
    if (!small) {
      i = m;
      j = n;
    } else
      while (i < m || j < n) {
        if (i < m && j < n && a[i] === b[j] && a[i].trim()) break;
        if (
          j === n ||
          (i < m &&
            rows[i - start + 1][j - offset] >= rows[i - start][j - offset + 1])
        )
          i++;
        else j++;
      }
    let remove = a.slice(from, i).join(""),
      insert = b.slice(to, j).join("");
    const space = remove.match(/\s+$/)?.[0];
    const trailing = space && insert.endsWith(space) ? space : "";
    if (trailing) {
      remove = remove.slice(0, -trailing.length);
      insert = insert.slice(0, -trailing.length);
    }
    if (remove === insert) equal(remove);
    else result.push({ type: "change", remove, insert });
    equal(trailing);
    if (i < m && j < n) {
      equal(a[i++]);
      j++;
    }
  }
  equal(a.slice(m).join(""));
  return result;
}

type Decisions = Record<number, boolean>;
export function KalosInlineDiff({
  original = "",
  suggested = "",
  changes,
  ...props
}: InlineDiffProps) {
  const segments = useMemo(
    () => changes ?? diffWords(original, suggested),
    [changes, original, suggested],
  );
  return (
    <Review key={JSON.stringify(segments)} segments={segments} {...props} />
  );
}

function Review({
  segments,
  label,
  className = "",
  ref,
  onChange,
  onDone,
}: InlineDiffProps & { segments: readonly DiffSegment[] }) {
  const edits = segments.filter((s) => s.type === "change");
  const [history, setHistory] = useState<Decisions[]>([{}]);
  const current = history.at(-1)!;
  const pending = edits.map((_, i) => i).filter((i) => !(i in current));
  const [active, highlight] = useState<number | null>(null);
  const [message, announce] = useState("");
  const card = useRef<HTMLDivElement>(null),
    pop = useRef<HTMLDivElement>(null),
    undoButton = useRef<HTMLButtonElement>(null);
  const marks = useRef(new Map<number, HTMLSpanElement>());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => () => clearTimeout(timer.current), []);
  function leave() {
    stop();
    timer.current = setTimeout(() => {
      if (!card.current?.contains(document.activeElement)) highlight(null);
    }, 140);
  }
  useLayoutEffect(() => {
    const mark = active === null ? null : marks.current.get(active),
      root = card.current,
      panel = pop.current;
    if (!root || !panel || !mark) return;
    function place() {
      if (!mark || !root || !panel) return;
      const box = root.getBoundingClientRect(),
        scale = box.width / root.offsetWidth || 1;
      // A wrapped suggestion's bounding box includes the empty space between lines.
      // Anchor to its first line even when the pointer moves to a continuation.
      const rect = mark.getClientRects()[0];
      if (!rect) return;
      const center = ((rect.left + rect.right) / 2 - box.left) / scale;
      const top = (rect.top - box.top) / scale;
      const below = top < panel.offsetHeight + 12;
      panel.style.left =
        Math.max(
          8,
          Math.min(
            center - panel.offsetWidth / 2,
            root.offsetWidth - panel.offsetWidth - 8,
          ),
        ) + "px";
      panel.style.top =
        (below
          ? (rect.bottom - box.top) / scale + 6
          : top - panel.offsetHeight - 6) + "px";
    }
    place();
    const resize = new ResizeObserver(place);
    resize.observe(root);
    resize.observe(panel);
    root.addEventListener("transitionend", place);
    return () => {
      resize.disconnect();
      root.removeEventListener("transitionend", place);
    };
  }, [active, history]);
  function apply(stack: Decisions[], action: string) {
    stop();
    const next = stack.at(-1)!;
    setHistory(stack);
    let index = 0;
    const text = segments
      .map((s) =>
        s.type === "equal" ? s.text : next[index++] ? s.insert : s.remove,
      )
      .join("");
    const left = edits.length - Object.keys(next).length;
    announce(action + "，剩余 " + left + " 项");
    onChange?.(text);
    if (!left && pending.length) onDone?.(text);
  }
  function decide(accept: boolean, index?: number, focus = false) {
    if (!pending.length || (index !== undefined && !pending.includes(index)))
      return;
    const next = { ...current };
    for (const i of index === undefined ? pending : [index]) next[i] = accept;
    const remaining = pending.filter((i) => !(i in next));
    const target = remaining.find((i) => i > (index ?? -1)) ?? remaining[0];
    highlight(focus ? (target ?? null) : null);
    apply(
      [...history, next],
      (accept ? "已更正" : "已忽略") +
        (index === undefined ? "全部建议" : "建议 " + (index + 1)),
    );
    if (focus) {
      if (target !== undefined)
        marks.current.get(target)?.focus({ preventScroll: true });
      else
        queueMicrotask(() =>
          undoButton.current?.focus({ preventScroll: true }),
        );
    }
  }
  function undo(focus = false) {
    if (history.length < 2) return;
    const previous = history.slice(0, -1);
    const first = edits.findIndex(
      (_, i) => i in current && !(i in previous.at(-1)!),
    );
    apply(previous, "已撤销");
    highlight(first);
    if (focus)
      queueMicrotask(() =>
        marks.current.get(first)?.focus({ preventScroll: true }),
      );
  }
  useImperativeHandle(ref, () => ({
    highlight: (i) => highlight(i !== null && pending.includes(i) ? i : null),
    accept: (i) => decide(true, i),
    reject: (i) => decide(false, i),
    acceptAll: () => decide(true),
    rejectAll: () => decide(false),
    undo: () => undo(),
    reset() {
      highlight(null);
      apply([{}], "已重置");
    },
  }));
  function navigate(step: number) {
    const pos = active === null ? (step > 0 ? -1 : 0) : pending.indexOf(active);
    highlight(pending[(pos + step + pending.length) % pending.length]);
  }
  let change = 0;
  return (
    <div
      className={"kalos-inline-diff " + className}
      ref={card}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) highlight(null);
      }}
      onKeyDown={(e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === "Escape") {
          highlight(null);
          return;
        }
        if (active === null) return;
        const key = e.key.toLowerCase();
        if (
          ["n", "y", "backspace"].includes(key) ||
          (key === "enter" && e.target === marks.current.get(active))
        ) {
          e.preventDefault();
          decide(key === "y" || key === "enter", active, true);
        }
      }}
    >
      <style href={inlineDiffHref} precedence="kalos">
        {inlineDiffCss}
      </style>
      <div className="kid-body">
        {label && (
          <div className="kid-label">
            <svg viewBox="0 0 16 16" aria-hidden>
              <path d="M8 1.4Q8.5 5.6 12.5 6Q8.5 6.5 8 10.6Q7.5 6.5 3.5 6Q7.5 5.5 8 1.4M12.5 10Q12.8 11.8 14.4 12Q12.8 12.3 12.5 14Q12.2 12.3 10.5 12Q12.2 11.8 12.5 10" />
            </svg>
            <span title={label} dir="auto">
              {label}
            </span>
          </div>
        )}
        <div className="kid-text" dir="auto">
          {segments.map((s, k) => {
            if (s.type === "equal") return <span key={k}>{s.text}</span>;
            const i = change++,
              waiting = !(i in current);
            const description = [
              s.remove && "删除“" + s.remove + "”",
              s.insert && "添加“" + s.insert + "”",
            ]
              .filter(Boolean)
              .join("，");
            return (
              <span
                key={k}
                ref={(el) => {
                  if (el) marks.current.set(i, el);
                  else marks.current.delete(i);
                }}
                className="kid-edit"
                data-active={active === i || undefined}
                data-result={waiting ? undefined : current[i] ? "yes" : "no"}
                {...(waiting
                  ? {
                      role: "button",
                      tabIndex: 0,
                      "aria-label": `建议 ${i + 1}，共 ${edits.length} 项，${description}。按 Y 更正，按 N 忽略`,
                      onPointerMove: () => {
                        stop();
                        highlight(i);
                      },
                      onPointerLeave: leave,
                      onFocus: () => {
                        stop();
                        highlight(i);
                      },
                      onClick: () => highlight(i),
                      onKeyDown: (e: React.KeyboardEvent) => {
                        if (e.key === " ") {
                          e.preventDefault();
                          highlight(i);
                        }
                      },
                    }
                  : {})}
              >
                {s.remove && (
                  <del aria-hidden={current[i] === true}>{s.remove}</del>
                )}
                {s.insert && (
                  <ins aria-hidden={current[i] === false}>{s.insert}</ins>
                )}
              </span>
            );
          })}
        </div>
      </div>
      <div className="kid-bar">
        <div className="kid-layer" inert={!pending.length}>
          <span className="kid-count">
            <b>{pending.length}</b>
            <span>条建议</span>
          </span>
          <div className="kid-nav">
            {[-1, 1].map((step) => (
              <button
                type="button"
                key={step}
                aria-label={step === 1 ? "下一条建议" : "上一条建议"}
                onClick={() => navigate(step)}
              >
                <svg viewBox="0 0 16 16" aria-hidden>
                  <path
                    d={
                      step === 1
                        ? "M6 3.5 10.5 8 6 12.5"
                        : "M10 3.5 5.5 8 10 12.5"
                    }
                  />
                </svg>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => decide(false, undefined, true)}>
            全部忽略
          </button>
          <button
            type="button"
            className="kid-primary"
            onClick={() => decide(true, undefined, true)}
          >
            全部更正
          </button>
        </div>
        <div className="kid-layer kid-done" inert={!!pending.length}>
          <svg viewBox="0 0 16 16" aria-hidden>
            <path pathLength="1" d="M4 8.5 7 11 12 5" />
          </svg>
          已审阅全部建议
          <button
            type="button"
            ref={undoButton}
            disabled={!edits.length}
            onClick={() => undo(true)}
          >
            <svg viewBox="0 0 16 16" aria-hidden>
              <path d="M6 4 3 7l3 3M3 7h7a3.5 3.5 0 0 1 0 7H8" />
            </svg>
            撤销
          </button>
        </div>
      </div>
      <div
        ref={pop}
        className="kid-pop"
        role="group"
        aria-label="审阅建议"
        inert={active === null}
        onPointerEnter={stop}
        onPointerLeave={leave}
        onMouseDown={(e) => e.preventDefault()}
      >
        {[true, false].map((yes) => (
          <button
            key={String(yes)}
            type="button"
            tabIndex={-1}
            className={yes ? "kid-primary" : ""}
            onClick={() => active !== null && decide(yes, active, true)}
          >
            <svg viewBox="0 0 16 16" aria-hidden>
              <path d={yes ? "M3 8 6.5 11.5 13 4.5" : "M4 4 12 12M4 12 12 4"} />
            </svg>
            {yes ? "更正" : "忽略"}
            <kbd>{yes ? "Y" : "N"}</kbd>
          </button>
        ))}
      </div>
      <span className="kid-live" aria-live="polite">
        {message}
      </span>
    </div>
  );
}
