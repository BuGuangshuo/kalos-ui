"use client";

import { Check, FileText, Plus } from "lucide-react";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cursorCss, cursorStyleHref } from "@/components/ui/kalos-agent-cursor-styles";

export type CursorAgent = {
  id: string;
  name: string;
  avatar?: ReactNode;
  color?: string;
  tint?: string;
  cost?: number;
};
export type DocCell = { id: string; text: string; tone?: "neutral" | "blue" | "orange" };
export type DocBlock = {
  id: string;
  kind?: "title" | "heading" | "paragraph" | "item" | "image" | "code" | "table";
  text?: string;
  rows?: DocCell[][];
  src?: string;
  alt?: string;
  float?: "left" | "right";
  loading?: boolean;
  width?: number;
  ratio?: number;
};
export type DocSuggestion = {
  id: string;
  agent: string;
  block: string;
  at: number;
  remove?: string;
  insert?: string;
  note?: string;
};
export type DocComment = {
  id: string;
  agent: string;
  block: string;
  at?: number;
  x?: number;
  y?: number;
  text: string;
  open?: boolean;
};
export type AgentCursor = {
  block: string;
  at?: number;
  in?: "comment" | "text";
  select?: [number, number] | boolean;
  point?: [number, number];
  doing?: string;
  typing?: boolean;
};
export type KalosAgentCursorProps = {
  agents: CursorAgent[];
  blocks: DocBlock[];
  cursors: Record<string, AgentCursor | null>;
  suggestions?: DocSuggestion[];
  comments?: DocComment[];
  title?: string;
  height?: number;
  className?: string;
  onAccept?: (s: DocSuggestion) => void;
  onReject?: (s: DocSuggestion) => void;
  onAcceptAll?: () => void;
  onResolveComment?: (c: DocComment) => void;
  onReply?: (c: DocComment, text: string) => void;
  following?: string | null;
  onFollowingChange?: (id: string | null) => void;
  formatCost?: (value: number) => string;
  tabs?: { id: string; label: string }[];
  tab?: string;
  onTabChange?: (id: string) => void;
};

export function acceptSuggestion(blocks: DocBlock[], suggestions: DocSuggestion[], id: string) {
  const edit = suggestions.find((s) => s.id === id);
  if (!edit) return { blocks, suggestions };
  const { at, remove = "", insert = "" } = edit;
  const update = <T extends DocBlock | DocCell>(b: T): T => {
    if (b.id !== edit.block) return b;
    const text = b.text ?? "";
    return { ...b, text: text.slice(0, at) + insert + text.slice(at + remove.length) };
  };
  return {
    blocks: blocks.map((b) => (b.rows ? { ...b, rows: b.rows.map((row) => row.map(update)) } : update(b))),
    suggestions: suggestions
      .filter((s) => s.id !== id)
      .map((s) => (s.block === edit.block && s.at >= at ? { ...s, at: s.at + insert.length - remove.length } : s)),
  };
}

function ink(agent?: CursorAgent) {
  return {
    "--agent-flag": agent?.color ?? "var(--kac-flag)",
    "--agent": agent?.color ?? "var(--kac-ink)",
    "--tint": agent?.tint ?? "color-mix(in srgb,var(--agent) 16%,var(--kac-sheet))",
  } as CSSProperties;
}
function avatar(agent?: CursorAgent) {
  return (
    <span className="kac-avatar" aria-hidden>
      {agent?.avatar ?? agent?.name[0]}
    </span>
  );
}

// Offsets refer to the original text. Added spans occupy space but consume no source characters.
function textRange(block: HTMLElement, from: number, to = from) {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let pos = 0,
    started = false;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest("ins,[role=dialog]")) continue;
    const end = pos + (node.textContent?.length ?? 0);
    if (!started && from <= end) {
      range.setStart(node, Math.max(0, from - pos));
      started = true;
    }
    if (started && to <= end) {
      range.setEnd(node, Math.max(0, to - pos));
      return range;
    }
    pos = end;
  }
  if (!started) range.selectNodeContents(block);
  range.collapse(false);
  return range;
}

function Comment({
  comment,
  agent,
  onReply,
  onResolveComment,
}: { comment: DocComment; agent?: CursorAgent } & Pick<KalosAgentCursorProps, "onReply" | "onResolveComment">) {
  const [expanded, setExpanded] = useState(false);
  const [reply, setReply] = useState("");
  const open = expanded || !!comment.open;
  const pin = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = pin.current!;
    const body = box.querySelector<HTMLElement>(".kac-body")!;
    const resize = () => box.style.setProperty("--body-height", body.offsetHeight + "px");
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(body);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={pin}
      className="kac-pin"
      data-pin={comment.id}
      data-open={open}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={(e) => {
        if (!e.currentTarget.contains(document.activeElement)) setExpanded(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          pin.current?.querySelector("button")?.focus();
          setExpanded(false);
        }
      }}
    >
      <button
        type="button"
        className="kac-hit"
        aria-label={agent?.name + " 批注：" + comment.text}
        aria-expanded={open}
        onClick={() => setExpanded(true)}
      >
        {avatar(agent)}
      </button>
      <div className="kac-body" inert={!open}>
        <div className="kac-by">
          <b>{agent?.name}</b>
          <span>now</span>
        </div>
        <div data-note={comment.id}>{comment.text || "\u200b"}</div>
        {(onReply || onResolveComment) && (
          <div className="kac-actions">
            {onReply && (
              <input
                aria-label="回复批注"
                placeholder="Reply"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing && reply.trim()) {
                    e.preventDefault();
                    onReply(comment, reply.trim());
                    setReply("");
                  }
                }}
              />
            )}
            {onResolveComment && (
              <button type="button" aria-label="解决批注" onClick={() => onResolveComment(comment)}>
                <Check size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function KalosAgentCursor({
  agents,
  blocks,
  cursors,
  comments = [],
  suggestions = [],
  title = "Untitled",
  height,
  className = "",
  tabs,
  tab,
  onTabChange,
  onReply,
  onResolveComment,
  onAccept,
  onReject,
  onAcceptAll,
  following,
  onFollowingChange,
  formatCost = (n) => "$" + n.toFixed(2),
}: KalosAgentCursorProps) {
  const stage = useRef<HTMLDivElement>(null);
  const [follow, setFollow] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const selected = following === undefined ? follow : following;
  const person = (id: string) => agents.find((a) => a.id === id);
  const count = agents.filter((a) => cursors[a.id]).length;
  const costs = agents.some((a) => a.cost != null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(closeTimer.current), []);
  const show = (id: string | null) => {
    clearTimeout(closeTimer.current);
    setActive(id);
  };
  const leave = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActive(null), 150);
  };

  // Re-measure after changes to text, zoom, fonts or a floating image's animated width.
  useLayoutEffect(() => {
    const page = stage.current!;
    const all = (selector: string) => Array.from(page.querySelectorAll<HTMLElement>(selector));
    const content = new Map(all("[data-block]").map((x) => [x.dataset.block, x]));
    const notes = new Map(all("[data-note]").map((x) => [x.dataset.note, x]));
    const inserts = all("ins[data-author]");
    const pins = all("[data-pin]"),
      pointers = all("[data-pointer]"),
      marks = all("[data-selection]");
    const measure = () => {
      for (const block of content.values()) {
        if (block.dataset.held === "true") block.dataset.size = block.offsetWidth * 2 + " × " + block.offsetHeight * 2;
      }
      const base = page.getBoundingClientRect(),
        scale = base.width / page.offsetWidth;
      if (!scale) return;
      const left = (v: number) => (v - base.left) / scale,
        top = (v: number) => (v - base.top) / scale;
      const place = (node: HTMLElement, x: number, y: number, w: number, h: number) => {
        node.style.left = Math.max(4, Math.min(x, page.clientWidth - w - 6)) + "px";
        node.style.top = (y + h > page.clientHeight ? Math.max(0, y - h - 26) : y) + "px";
      };
      comments.forEach((c, i) => {
        const target = content.get(c.block),
          pin = pins[i];
        pin.hidden = !target;
        if (!target) return;
        const rect = c.at == null ? target.getBoundingClientRect() : textRange(target, c.at).getBoundingClientRect();
        const x = c.at == null ? (c.x ?? 0.025) * page.clientWidth : left(rect.left);
        const y = top(rect.top) + (c.y ?? 0);
        const w = pin.querySelector<HTMLElement>(".kac-body")!.offsetWidth;
        const h = pin.querySelector<HTMLElement>(".kac-body")!.offsetHeight;
        pin.style.setProperty("--closed-left", Math.min(x, page.clientWidth - 28) + "px");
        pin.style.setProperty("--open-left", Math.max(0, Math.min(x, page.clientWidth - w - 6)) + "px");
        const up = y + h > page.clientHeight;
        pin.style.top = up ? "auto" : y + "px";
        pin.style.bottom = up ? page.clientHeight - y - 28 + "px" : "auto";
      });
      const popup = page.querySelector<HTMLElement>(".kac-popup");
      if (popup) {
        const trigger = popup.previousElementSibling!;
        const rect = (trigger.querySelector("ins") ?? trigger).getBoundingClientRect();
        place(popup, left(rect.left), top(rect.bottom) + 5, popup.offsetWidth, popup.offsetHeight);
      }
      agents.forEach((a, i) => {
        const cursor = cursors[a.id],
          pointer = pointers[i],
          mark = marks[i];
        const target = cursor && (cursor.in === "comment" ? notes : content).get(cursor.block);
        const entering = pointer.dataset.visible !== "true" && !!target;
        pointer.dataset.visible = String(!!target);
        if (!target || !cursor) {
          mark.replaceChildren();
          return;
        }
        const rect = target.getBoundingClientRect();
        const caretHeight = target.tagName === "H2" ? 24 : target.tagName === "PRE" ? 14 : 16;
        pointer.dataset.point = String(!!cursor.point);
        pointer.style.setProperty("--caret-height", caretHeight + "px");
        pointer.style.setProperty("--arrow-top", cursor.point ? "0px" : caretHeight / 2 - 6 + "px");
        let x = left(rect.left),
          y = top(rect.top);
        if (cursor.point) {
          x += (rect.width / scale) * cursor.point[0];
          y += (rect.height / scale) * cursor.point[1];
        } else {
          const inserted = cursor.typing && inserts.find((el) => el.dataset.author === a.id && target.contains(el));
          const r = inserted
            ? inserted.getBoundingClientRect()
            : textRange(target, cursor.at ?? 0).getBoundingClientRect();
          if (r.height) {
            x = left(inserted ? r.right : r.left);
            y = top((r.top + r.bottom) / 2);
          }
        }
        if (entering) pointer.style.transitionProperty = "opacity";
        pointer.style.setProperty("--kac-x", x + "px");
        pointer.style.transform = "translate(" + x + "px," + y + "px)";
        const fade = height == null ? 1 : Math.min(1, Math.max(0, (0.97 - (y + 20) / page.clientHeight) / 0.47));
        pointer.style.setProperty("--kac-fade", String(fade));
        if (entering) {
          // Commit the first position before allowing subsequent moves to glide.
          pointer.getBoundingClientRect();
          pointer.style.removeProperty("transition-property");
        }
        const lines = Array.isArray(cursor.select)
          ? Array.from(textRange(target, ...cursor.select).getClientRects())
          : [];
        while (mark.childElementCount > lines.length) mark.lastChild?.remove();
        lines.forEach((line, j) => {
          const span = (mark.children[j] as HTMLElement) ?? mark.appendChild(document.createElement("span"));
          Object.assign(span.style, {
            left: left(line.left) + "px",
            top: top(line.top) + "px",
            width: line.width / scale + "px",
            height: line.height / scale + "px",
          });
        });
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    [page, ...content.values(), ...notes.values()].forEach((x) => observer.observe(x));
    return () => observer.disconnect();
  }, [agents, blocks, comments, cursors, suggestions, active, height]);

  function renderText(b: DocBlock | DocCell) {
    const source = b.text ?? "";
    const edits = suggestions.filter((s) => s.block === b.id).sort((a, b) => a.at - b.at);
    if (!edits.length) return source;
    let pos = 0;
    const nodes = edits.map((s) => {
      const prefix = source.slice(pos, s.at);
      pos = s.at + (s.remove?.length ?? 0);
      const agent = person(s.agent),
        open = active === s.id;
      return (
        <Fragment key={s.id}>
          {prefix}
          <span
            className="kac-change"
            style={ink(agent)}
            data-open={open}
            onMouseEnter={() => show(s.id)}
            onMouseLeave={(e) => {
              if (!e.currentTarget.contains(document.activeElement)) leave();
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) show(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.currentTarget.querySelector<HTMLElement>("[role=button]")?.focus();
                show(null);
              }
            }}
          >
            <span
              tabIndex={0}
              role="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-label={
                agent?.name + " 建议：" + (s.remove ? "删除 " + s.remove : "") + (s.insert ? " 添加 " + s.insert : "")
              }
              onFocus={() => show(s.id)}
              onClick={() => show(s.id)}
              onKeyDown={(e) => {
                if (["Enter", " "].includes(e.key)) {
                  e.preventDefault();
                  show(s.id);
                }
              }}
            >
              {s.remove && <del>{s.remove}</del>}
              {s.insert != null && <ins data-author={s.agent}>{s.insert}</ins>}
            </span>
            {open && (
              <span className="kac-popup" role="dialog" aria-label="修改建议">
                <span className="kac-by">
                  {avatar(agent)}
                  <b>{agent?.name}</b> suggests a {s.remove && s.insert ? "rewrite" : s.remove ? "deletion" : "change"}
                </span>
                {s.note && <span>{s.note}</span>}
                <span className="kac-actions">
                  {onReject && (
                    <button
                      type="button"
                      onClick={() => {
                        show(null);
                        onReject(s);
                      }}
                    >
                      Reject
                    </button>
                  )}
                  {onAccept && (
                    <button
                      type="button"
                      className="kac-primary"
                      onClick={() => {
                        show(null);
                        onAccept(s);
                      }}
                    >
                      Accept
                    </button>
                  )}
                </span>
              </span>
            )}
          </span>
        </Fragment>
      );
    });
    return (
      <>
        {nodes}
        {source.slice(pos)}
      </>
    );
  }
  function renderBlock(b: DocBlock, i: number) {
    if (b.kind === "item") {
      if (blocks[i - 1]?.kind === "item") return null;
      const items = [];
      for (let j = i; blocks[j]?.kind === "item"; j++)
        items.push(
          <li key={blocks[j].id} data-block={blocks[j].id}>
            {renderText(blocks[j])}
          </li>,
        );
      return <ul key={b.id}>{items}</ul>;
    }
    if (b.kind === "image") {
      const owner = agents.find((a) => cursors[a.id]?.block === b.id && cursors[a.id]?.select === true);
      return (
        <figure
          key={b.id}
          style={{ float: b.float, width: (b.width ?? 1) * 100 + "%", ...ink(owner) }}
          data-float={b.float}
        >
          <div
            className="kac-image"
            data-block={b.id}
            data-held={!!owner}
            role="img"
            aria-label={b.alt ?? "图片"}
            aria-busy={b.loading}
            style={{
              aspectRatio: b.ratio,
              height: b.ratio ? undefined : 88,
              backgroundImage: b.src && !b.loading ? "url(" + JSON.stringify(b.src) + ")" : undefined,
            }}
          >
            {owner && (
              <>
                <i />
                <i />
                <i />
                <i />
              </>
            )}
          </div>
          {b.text && <figcaption>{b.text}</figcaption>}
        </figure>
      );
    }
    if (b.kind === "table")
      return (
        <div
          key={b.id}
          className="kac-grid"
          data-adding={Object.values(cursors).some((c) => c?.block === b.id)}
          data-block={b.id}
          style={{ height: ((b.rows?.length ?? 0) + 1) * 40 + 1 }}
        >
          <table>
            <tbody>
              {b.rows?.map((row, r) => {
                const Cell = r ? "td" : "th";
                return (
                  <tr key={row[0]?.id}>
                    {row.map((cell) => (
                      <Cell key={cell.id}>
                        <span data-tone={cell.tone} data-block={cell.id}>
                          {renderText(cell)}
                        </span>
                      </Cell>
                    ))}
                  </tr>
                );
              })}
              <tr>
                <td colSpan={b.rows?.[0]?.length}>
                  <span className="kac-add">
                    <Plus size={14} />
                    Add row
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      );
    const Tag = b.kind === "title" ? "h2" : b.kind === "heading" ? "h3" : b.kind === "code" ? "pre" : "p";
    return (
      <Tag key={b.id} data-block={b.id}>
        {renderText(b)}
      </Tag>
    );
  }
  return (
    <div className={"kalos-agent-cursor " + className}>
      <style href={cursorStyleHref} precedence="kalos">
        {cursorCss}
      </style>
      {tabs && (
        <div className="kac-tabs">
          {tabs.map((t) => (
            <button
              type="button"
              key={t.id}
              aria-pressed={tab === t.id}
              onClick={() => {
                show(null);
                if (t.id !== tab) {
                  setFollow(null);
                  if (selected) onFollowingChange?.(null);
                }
                onTabChange?.(t.id);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
      <div className="kac-stage" ref={stage} data-fixed={height != null}>
        <div className="kac-sheet" style={{ height }}>
          <div className="kac-bar">
            <FileText size={14} strokeWidth={1.5} />
            <span className="kac-title">{title}</span>
            <div className="kac-people">
              {agents.map((a) => {
                const c = cursors[a.id],
                  pressed = selected === a.id;
                return (
                  <button
                    type="button"
                    key={a.id}
                    className="kac-face"
                    data-away={!c}
                    data-busy={!!c?.doing}
                    style={ink(a)}
                    aria-pressed={pressed}
                    aria-label={a.name + " · " + (c?.doing ?? (c ? "在线" : "离开"))}
                    onClick={() => {
                      const id = pressed ? null : a.id;
                      setFollow(id);
                      onFollowingChange?.(id);
                    }}
                  >
                    {avatar(a)}
                    <span className="kac-tip">
                      <b>{a.name}</b>
                      {c?.doing ?? (c ? "Here" : "Away")}
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="kac-sum">
              {suggestions.length
                ? suggestions.length + " suggestion" + (suggestions.length === 1 ? "" : "s")
                : count + " here"}
            </span>
            {costs && <b className="kac-total">{formatCost(agents.reduce((sum, a) => sum + (a.cost ?? 0), 0))}</b>}
            {onAcceptAll && (
              <button type="button" className="kac-primary" disabled={!suggestions.length} onClick={onAcceptAll}>
                Accept all
              </button>
            )}
          </div>
          {agents.map((a) => (
            <div key={a.id} data-selection="" style={ink(a)} data-dim={!!selected && selected !== a.id} />
          ))}
          <div className="kac-text" key={tab}>
            {blocks.map(renderBlock)}
          </div>
          {comments.map((c) => (
            <Comment
              key={c.id}
              comment={c}
              agent={person(c.agent)}
              onReply={onReply}
              onResolveComment={onResolveComment}
            />
          ))}
          <span className="sr-only" aria-live="polite">
            {suggestions.map((s) => person(s.agent)?.name + " " + (s.note ?? s.insert)).join(" ")}
          </span>
        </div>
        {/* Pointers may extend beyond the masked document without moving off their text. */}
        {agents.map((a) => {
          const c = cursors[a.id],
            dim = !!selected && selected !== a.id;
          return (
            <div key={a.id} data-pointer="" style={ink(a)} aria-hidden data-dim={dim} data-typing={!!c?.typing}>
              <span className="kac-caret" />
              <svg width="20" height="22" viewBox="0 0 20 22">
                <path
                  d="M2 3Q2 0 5 2L17 13Q19 15 16 15H9L5 20Q2 22 2 19Z"
                  fill="var(--agent)"
                  stroke="var(--kac-sheet)"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="kac-flag">
                <span>
                  {a.name}
                  {a.cost != null && <small>{formatCost(a.cost)}</small>}
                </span>
                <span data-doing={!!c?.doing && !dim}>{c?.doing}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
