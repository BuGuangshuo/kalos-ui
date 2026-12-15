import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Skel } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";
import { useCamera, useSize } from "./camera";
import { Badge, Detail, Mark, Request, Steps, Tool } from "./controls";
import { Links, Ports } from "./links";
import { decisions, labels, type Run } from "./run";

function Skeleton() {
  return <>
    <div className="ar-card-head"><Skel width={24} height={24} radius={7} /><Skel width={90} height={10} /></div>
    <div className="ar-skeleton-role"><Skel width={120} height={8} /></div>
    <div className="ar-steps ar-skeleton-steps">
      {[150, 120, 170].map(width => <Skel key={width} width={width} height={8} />)}
    </div>
  </>;
}

type CanvasProps = {
  run: Run; loading: boolean; prompt: string; replay: () => void;
  selected: number | null; select: (index: number | null) => void;
};

export function Canvas({ run, prompt, loading, replay, selected, select }: CanvasProps) {
  const root = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [focus, setFocus] = useState(0);
  const child = useRef(1);
  const size = useSize(root);
  const waiting = run.members.findIndex(m => m.waiting);
  const { points, vertical, stage, world, events, fit, zoom, reveal, moved } = useCamera(size, waiting, selected !== null);
  const scene = { members: run.members, points, vertical };

  useEffect(() => {
    if (selected === null) return;
    const index = selected;
    function escape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) {
        if (root.current?.querySelector(".ar-detail")?.contains(document.activeElement)) {
          cards.current[index]?.focus({ preventScroll: true });
        }
        select(null);
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [selected, select]);

  function keyDown(event: KeyboardEvent, index: number) {
    let next = index;
    switch (event.key) {
      case "ArrowUp": next = vertical ? Math.max(0, index - 1) : 0; break;
      case "ArrowDown": next = vertical ? Math.min(4, index + 1) : index || child.current; break;
      case "ArrowLeft": next = Math.max(1, index - 1); break;
      case "ArrowRight": next = Math.min(4, index + 1); break;
      case "Enter": case " ":
        event.preventDefault();
        select(selected === index ? null : index);
        return;
      default: return;
    }
    event.preventDefault();
    cards.current[next]?.focus({ preventScroll: true });
    reveal(next, selected !== null);
  }

  return <div className="ar-canvas" ref={root}>
    <div className="ar-stage" ref={stage} hidden={!size.width || !size.height} {...events} onClick={event => {
      if (event.target === event.currentTarget && !moved.current) select(null);
    }}>
      <div ref={world} className="ar-world" role="group" aria-label="智能体">
        <Links {...scene} />
        {run.members.map((member, index) => {
          const { x, y } = points[index];
          return <div key={member.id} className="ar-node" style={{ left: x, top: y }}>
            {loading ? <div className="ar-card"><Skeleton /></div> :
              <div className="ar-card" data-status={member.status} role="button" aria-expanded={selected === index}
                aria-label={[member.name, member.role, labels[member.status], member.waiting && decisions[member.waiting].question].filter(Boolean).join("，")}
                ref={el => { cards.current[index] = el; }} tabIndex={focus === index ? 0 : -1}
                onFocus={() => { setFocus(index); if (index) child.current = index; }}
                onKeyDown={e => keyDown(e, index)}
                onClick={e => {
                  if (!e.detail || !moved.current) select(selected === index ? null : index);
                }}>
                <div className="ar-card-head">
                  <span className="ar-logo"><Mark agent={member} animate={member.status === "running"} /></span>
                  <b>{member.name}</b><Badge status={member.status} />
                </div>
                <span className="ar-role">{member.role} · {member.model}
                  {!!member.steps.length && <span className="ac-num"> · {member.done}/{member.steps.length}</span>}
                </span>
                <Steps member={member} />
              </div>}
            {member.waiting && <Request owner={member.waiting} run={run} compact />}
          </div>;
        })}
        <Ports {...scene} />
      </div>
    </div>
    {!loading && <div className="ar-summary" data-panel={selected !== null || undefined}>
      <div title={prompt}><Icon name="presentation" size={15} /><b>{prompt || "尚未运行"}</b></div>
      <span className="ac-num">{run.completed}/4 已完成</span>
      {waiting >= 0 && <Badge status={run.members[waiting].status} />}
    </div>}
    <div className="ar-toolbar" role="group" aria-label="画布">
      <Tool icon="minus" label="缩小" action={() => zoom(-1)} />
      <Tool icon="plus" label="放大" action={() => zoom(1)} />
      <i />
      <Tool icon="fit" label="适应画布" action={fit} />
      <Tool icon="repeat" label="重新运行" action={replay} disabled={loading} />
    </div>
    {selected !== null && <Detail key={selected} member={run.members[selected]} run={run} close={() => {
      select(null);
      cards.current[selected]?.focus({ preventScroll: true });
    }} />}
  </div>;
}
