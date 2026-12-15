import { Icon, type IconName } from "../ai-chat-shell/icons";
import { decisions, labels, type Agent, type Member, type Owner, type Run, type Status } from "./run";

export function Tool({ icon, label, action, disabled }: {
  icon: IconName; label: string; action: () => void; disabled?: boolean;
}) {
  return <button className="ar-tool" type="button" title={label} aria-label={label} disabled={disabled} onClick={action}>
    <Icon name={icon} size={15} />
  </button>;
}

export function Mark({ agent, animate }: { agent: Agent; animate?: boolean }) {
  return <span aria-hidden className="ar-mark" data-agent={agent.id} data-animate={animate || undefined}>
    {Array.from(agent.pixels, (bit, index) => <i key={index} style={{
      visibility: bit === "0" ? "hidden" : undefined,
      animationDelay: (index % 3 + Math.floor(index / 3)) * 120 + "ms",
    }} />)}
  </span>;
}

function Spinner({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" className="ar-spin" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
    <circle cx="8" cy="8" r="6" opacity=".18" />
    <path d="M8 2a6 6 0 0 1 6 6" strokeLinecap="round" />
  </svg>;
}

export function Badge({ status, icon = true }: { status: Status; icon?: boolean }) {
  return <span className="ar-badge" data-status={status}>
    {icon && (status === "running" ? <Spinner size={11} /> : status === "done" ? <Icon name="tick" size={11} /> :
      status === "blocked" || status === "failed" ? <Icon name="alert" size={12} /> : null)}
    {labels[status]}
  </span>;
}

export function Actions({ owner, run, compact }: { owner: Owner; run: Run; compact?: boolean }) {
  const block = decisions[owner];
  return <div className="ar-actions" role="group" aria-label={block.question}>
    {block.actions.map(item => <button type="button" key={item.id} onClick={() => run.answer(owner, item)}>
      {"icon" in item && (item.icon === "send" ?
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <path d="M4 8 19 3c1.5-.5 2.5.5 2 2l-5 15c-.6 2-3.3 2-4 0l-2-6-6-2c-2-.7-2-3.3 0-4ZM10 14l5-5" />
        </svg> : <Icon name={item.icon} size={compact ? 13 : 14} />)}
      {compact ? item.short : item.label}
    </button>)}
  </div>;
}

export function Request({ owner, run, compact }: { owner: Owner; run: Run; compact?: boolean }) {
  const block = decisions[owner];
  return <div className="ar-request" data-status={owner === "analyst" ? "failed" : "blocked"} data-compact={compact || undefined}>
    <b><Icon name="alert" size={13} />{block.question}</b>
    <span>{block.detail}</span>
    <Actions {...{ owner, run, compact }} />
  </div>;
}

export function Steps({ member, detail }: { member: Member; detail?: boolean }) {
  if (!member.steps.length) return <div className="ar-idle">{member.status === "idle"
    ? detail ? "还没有运行记录。" : "暂无任务"
    : detail ? "上一个智能体完成后开始。" : "等待上一步完成"}</div>;
  return <ol className="ar-steps">{member.steps.map(step => {
    const status = step.status === "running" ? member.status : step.status;
    return <li key={step.label} data-status={status}>
      <span aria-hidden>{status === "running" ? <Spinner size={12} /> : status === "done" ?
        <Icon name="tick" size={10} /> : <Icon name={status === "skipped" ? "minus" : "alert"} size={12} />}</span>
      <span>{step.label}</span>
      {detail && <small>{status === "skipped" ? "已跳过" : status === "blocked" ? "等待中" : labels[status]}</small>}
    </li>;
  })}</ol>;
}

export function Detail({ member, run, close }: { member: Member; run: Run; close: () => void }) {
  return <aside className="ar-detail" aria-label={member.name + "的步骤"}>
    <header><Mark agent={member} animate={member.status === "running"} /><b>{member.name}</b>
      <Tool icon="close" label="关闭详情" action={close} /></header>
    <div className="ar-body">
      <div>{member.role} · {member.model} · <Badge status={member.status} icon={false} /></div>
      <h2>步骤 <span className="ac-num">{member.done}/{member.steps.length}</span></h2>
      <Steps member={member} detail />
      {member.waiting && <Request owner={member.waiting} run={run} />}
    </div>
  </aside>;
}
