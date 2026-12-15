import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Skel, useFrame } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";

const changes = [
  ["请", "礼貌、尽可能详尽地", "用客户提问时使用的语言，在三句话内", "回答客户的问题。"],
  ["如果", "你", "帮助中心的现有文档", ""],
  ["", "无法解答客户的问题", "没有提供明确的答案", "，"],
  ["请", "先向客户致歉", "如实说明情况", "，并"],
  ["", "直接升级工单", "询问客户是否愿意将工单转交给人工客服", "。"],
  ["", "回复结尾要加上友好的问候，并承诺尽快退款。", "切勿承诺退款。", ""],
  ["遇到退款请求时，请附上", "公司博客的链接", "退款政策的链接，说明如何提交申请以及预计处理时间", "。"],
];
type Decision = "accept" | "reject";
type Decisions = (Decision | null)[];
const initial: Decisions = changes.map(() => null);

export function ReviewSkeleton() {
  return <div className="mb-card mb-review mb-review-loading">
    <Skel width="64%" height={8} />
    {[96, 88, 100, 56].map(width => <Skel key={width} width={width + "%"} height={10} />)}
    <footer><Skel width={72} height={28} /><Skel width={80} height={28} /></footer>
  </div>;
}

export function PromptReview({ workspace }: { workspace: string }) {
  const { notify } = useFrame();
  const [decisions, setDecisions] = useState(initial);
  const [before, setBefore] = useState(initial);
  const [active, setActive] = useState<number | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const restore = useRef<number | null>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const hide = useRef<number | undefined>(undefined);
  const remaining = decisions.flatMap((value, index) => value ? [] : [index]);
  const done = remaining.length === 0;
  const target = (index: number) => body.current?.querySelector<HTMLElement>(`[data-index="${index}"]`);

  function show(index: number | null) {
    clearTimeout(hide.current);
    setActive(index);
  }
  function dismiss() {
    clearTimeout(hide.current);
    hide.current = window.setTimeout(() => {
      if (!body.current?.querySelector(".mb-change:focus-visible")) setActive(null);
    }, 160);
  }
  useEffect(() => () => clearTimeout(hide.current), []);

  // 多行改动以首行定位。宿主预览可能缩放整个 iframe。
  useLayoutEffect(() => {
    if (active === null) return;
    const card = body.current;
    const change = target(active);
    const panel = popup.current;
    if (!card || !change || !panel) return;
    function align() {
      if (!card || !change || !panel) return;
      const bounds = card.getBoundingClientRect();
      const rect = change.getClientRects()[0];
      if (!rect || !bounds.width) return;
      const scale = card.offsetWidth / bounds.width;
      const center = (rect.left + rect.width / 2 - bounds.left) * scale;
      const limit = card.offsetWidth - panel.offsetWidth - 8;
      panel.style.left = Math.max(8, Math.min(limit, center - panel.offsetWidth / 2)) + "px";
      panel.style.top = (rect.top - bounds.top) * scale - panel.offsetHeight - 6 + "px";
    }
    align();
    const observer = new ResizeObserver(align);
    observer.observe(card);
    // 更正或忽略后，文字在收拢过渡中会重新换行。
    card.addEventListener("transitionend", align);
    return () => { observer.disconnect(); card.removeEventListener("transitionend", align); };
  }, [active, decisions]);

  useLayoutEffect(() => {
    if (done) undo.current?.focus({ preventScroll: true });
    else if (restore.current !== null) {
      target(restore.current)?.focus({ preventScroll: true });
      restore.current = null;
    }
  }, [done]);

  function navigate(direction: number) {
    const current = active === null ? (direction > 0 ? -1 : 0) : remaining.indexOf(active);
    const index = remaining[(current + direction + remaining.length) % remaining.length];
    show(index);
    target(index)?.focus({ preventScroll: true });
  }
  function decide(value: Decision, index?: number) {
    const next = decisions.map((old, i) => old ?? (index === undefined || i === index ? value : null));
    setBefore(decisions);
    setDecisions(next);
    const pending = remaining.filter(i => i !== index);
    if (index === undefined || !pending.length) {
      show(null);
      notify("已完成提示词审阅");
      return;
    }
    const nextIndex = pending.find(i => i > index) ?? pending[0];
    show(nextIndex);
    target(nextIndex)?.focus({ preventScroll: true });
  }

  return <section className="mb-card mb-review" ref={body}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) show(null); }}
    onKeyDown={event => {
      if (event.key === "Escape") show(null);
      if (active === null || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      const key = event.key.toLowerCase();
      if (key === "y" || key === "n") {
        event.preventDefault();
        decide(key === "y" ? "accept" : "reject", active);
      }
    }}>
    <h2>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 1.5Q8.3 5.7 12.5 6Q8.3 6.3 8 10.5Q7.7 6.3 3.5 6Q7.7 5.7 8 1.5M12 9Q12.3 11.2 14.5 11.5Q12.3 11.8 12 14Q11.7 11.8 9.5 11.5Q11.7 11.2 12 9" />
      </svg>
      <span>v12 变更 · 系统提示词，Mara Klein 编辑</span>
    </h2>
    <p>你是 {workspace} 的客户支持专员。
      {changes.map(([prefix, oldText, newText, suffix], i) => {
        const decision = decisions[i];
        return <Fragment key={i}>{prefix}
          <span data-index={i} className="mb-change" data-decision={decision} data-active={active === i || undefined}
            role={decision ? undefined : "button"} tabIndex={decision ? undefined : 0}
            aria-label={decision ? undefined : `将“${oldText}”改为“${newText}”`} aria-keyshortcuts={decision ? undefined : "Y N"}
            onPointerEnter={() => { if (!decision) show(i); }} onPointerLeave={() => { if (!decision) dismiss(); }}
            onFocus={() => show(i)} onClick={() => { if (!decision) show(i); }}
            onKeyDown={event => {
              if (event.key === "Enter" || event.key === " ") { event.preventDefault(); show(i); }
            }}>
            <del aria-hidden={decision === "accept"}>{oldText}</del><ins aria-hidden={decision === "reject"}>{newText}</ins>
          </span>{suffix}
        </Fragment>;
      })}
    </p>
    <footer>
      <div inert={done}>
        <span className="ac-sr" aria-live="polite">{remaining.length} 处待审阅</span>
        <button type="button" aria-label="上一处改动" onClick={() => navigate(-1)}><Icon name="chevronRight" /></button>
        <button type="button" aria-label="下一处改动" onClick={() => navigate(1)}><Icon name="chevronRight" /></button>
        <button type="button" className="mb-secondary" onClick={() => decide("reject")}>全部忽略</button>
        <button type="button" className="mb-primary" onClick={() => decide("accept")}>全部更正</button>
      </div>
      <div inert={!done}>
        <Icon name="tick" />已审阅全部改动
        <button type="button" className="mb-secondary" ref={undo} onClick={() => {
          restore.current = before.indexOf(null);
          setDecisions(before);
          show(null);
        }}><Icon name="undo" />撤销</button>
      </div>
    </footer>
    <div ref={popup} className="mb-pop" inert={active === null}
      onPointerEnter={() => clearTimeout(hide.current)} onPointerLeave={dismiss}>
      <button type="button" className="mb-primary" tabIndex={-1} onClick={() => active !== null && decide("accept", active)}>
        <Icon name="tick" />更正<kbd>Y</kbd>
      </button>
      <button type="button" className="mb-secondary" tabIndex={-1} onClick={() => active !== null && decide("reject", active)}>
        <Icon name="close" />忽略<kbd>N</kbd>
      </button>
    </div>
  </section>;
}
