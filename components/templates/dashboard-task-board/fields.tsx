import { Check, Link2, MessageCircleMore, Layers, Tags, UserRound } from "lucide-react";
import { ShellMenu } from "../ai-chat-shell/menu";
import { columns, states, owners, tags, projects, changePriority, type Task } from "./data";

export function Priority({ value }: { value: number }) {
  return value === 3 ? (
    <Check className="tb-check" size={13} strokeWidth={3} />
  ) : (
    <svg aria-hidden width="13" height="13" viewBox="0 0 13 13">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={1 + i * 4}
          y={8 - i * 3}
          width="2.8"
          height={3 + i * 3}
          rx="1.3"
          fill={value < i ? "var(--ac-line-strong)" : "var(--ac-tb-" + ["low", "medium", "high"][value] + ")"}
        />
      ))}
    </svg>
  );
}
function Indicator({ value }: { value: number }) {
  return <span aria-hidden className="tb-indicator" data-status={value} />;
}
export function Status({ task }: { task: Task }) {
  return (
    <span className="tb-status">
      <Indicator value={task.status} />
      {states[task.status]}
    </span>
  );
}
export function Counts({ task }: { task: Task }) {
  const links = task.links + task.files.length;
  return (
    <span className="tb-counts">
      {task.comments > 0 && (
        <>
          <MessageCircleMore size={12} />
          {task.comments}
        </>
      )}
      {links > 0 && (
        <>
          <Link2 size={13} />
          {links}
        </>
      )}
    </span>
  );
}
export function Avatar({ name }: { name: string }) {
  return (
    <span className="tb-avatar">
      {name
        .split(" ")
        .map((part) => part[0])
        .join("")}
    </span>
  );
}
export function Fields({ task, update }: { task: Task; update: (t: Task) => void }) {
  const choices = [
    {
      label: "状态",
      values: states,
      current: task.status,
      icon: (i: number) => <Indicator value={i} />,
      select: (status: number) =>
        update({ ...task, status, priority: status === 3 ? 3 : task.priority === 3 ? 0 : task.priority }),
    },
    {
      label: "优先级",
      values: columns,
      current: task.priority,
      icon: (i: number) => <Priority value={i} />,
      select: (i: number) => update(changePriority(task, i)),
    },
    {
      label: "负责人",
      values: owners,
      current: task.owner,
      icon: (i: number) => (i ? <Avatar name={owners[i]} /> : <UserRound size={14} />),
      select: (owner: number) => update({ ...task, owner }),
    },
    {
      label: "标签",
      values: tags,
      current: -1,
      icon: () => <Tags size={14} />,
      select: (i: number) =>
        update({
          ...task,
          labels: task.labels.includes(tags[i])
            ? task.labels.filter((t) => t !== tags[i])
            : [...task.labels, tags[i]],
        }),
    },
    {
      label: "所属项目",
      values: projects,
      current: task.project,
      icon: () => <Layers size={14} />,
      select: (project: number) => update({ ...task, project }),
    },
  ];
  return (
    <div className="tb-fields">
      {choices.map(({ label, values, current, icon, select }) => (
        <div key={label}>
          <span>{label}</span>
          <ShellMenu
            align="end"
            className="tb-screen"
            trigger={
              <button type="button" aria-label={label + " " + (values[current] ?? task.labels.join("、"))}>
                {icon(current)}
                {values[current] ?? (task.labels.join("、") || "无")}
              </button>
            }
            items={values.map((value, i) => ({
              label: value,
              logo: icon(i),
              checked: current < 0 ? undefined : i === current,
              shortcut: current < 0 && task.labels.includes(value) ? "✓" : undefined,
              onSelect: () => select(i),
            }))}
          />
        </div>
      ))}
    </div>
  );
}
