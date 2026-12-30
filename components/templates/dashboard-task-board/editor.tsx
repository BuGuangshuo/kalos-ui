import { useState, useRef, useEffect, useId } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Switch } from "@base-ui/react/switch";
import {
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
  Maximize2,
  Minimize2,
  Paperclip,
  Plus,
  Star,
  X,
} from "lucide-react";
import { useFrame } from "../ai-chat-shell/app-shell";
import { draft, owners, columns, type Task } from "./data";
import { Fields, Avatar } from "./fields";

function Attach({
  task,
  update,
  compact = false,
}: {
  task: Task;
  update: (task: Task) => void;
  compact?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        type="file"
        multiple
        hidden
        ref={input}
        aria-label="选择附件"
        onChange={(e) => {
          update({ ...task, files: [...task.files, ...Array.from(e.target.files ?? [])] });
          e.target.value = "";
        }}
      />
      <button type="button" aria-label="添加附件" onClick={() => input.current?.click()}>
        <Paperclip size={14} />
        {!compact && "添加附件"}
      </button>
    </>
  );
}
function Files({ task, update }: { task: Task; update: (task: Task) => void }) {
  return task.files.map((file, i) => (
    <button
      type="button"
      key={i}
      title="移除附件"
      onClick={() => update({ ...task, files: task.files.filter((_, j) => j !== i) })}
    >
      {file.name}
      <X size={12} />
    </button>
  ));
}
export function CreateTask({
  priority,
  save,
  close,
}: {
  priority: number;
  save: (t: Task) => void;
  close: () => void;
}) {
  const [task, set] = useState(() => draft(0, priority));
  const [again, repeat] = useState(false),
    [large, expand] = useState(false),
    [error, invalid] = useState(false);
  const title = useRef<HTMLInputElement>(null);
  const titleId = useId(),
    descriptionId = useId(),
    errorId = useId();
  const [show, setShow] = useState(true);
  const { theme } = useFrame();
  return (
    <Dialog.Root
      open={show}
      onOpenChange={setShow}
      onOpenChangeComplete={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="tb-screen tb-scrim" data-theme={theme} />
        <Dialog.Popup
          className="ac-layer tb-screen tb-dialog"
          data-theme={theme}
          data-large={large}
          initialFocus={title}
        >
          <form
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                e.currentTarget.requestSubmit();
              }
            }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!task.title.trim()) {
                invalid(true);
                title.current?.focus();
                return;
              }
              save({ ...task, title: task.title.trim() });
              if (!again) setShow(false);
              else {
                set({ ...task, title: "", description: "", files: [] });
                title.current?.focus();
              }
            }}
          >
            <header>
              <span>
                <Plus size={16} />
              </span>
              <div>
                <Dialog.Title>新建任务</Dialog.Title>
                <Dialog.Description>将添加到「{columns[task.priority]}」列</Dialog.Description>
              </div>
              <div className="tb-spacer" />
              <button type="button" aria-label={large ? "还原" : "放大"} onClick={() => expand(!large)}>
                {large ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
              <Dialog.Close aria-label="关闭">
                <X size={15} />
              </Dialog.Close>
            </header>
            <div className="tb-body">
              <div className="tb-inputs">
                <label
                  htmlFor={titleId}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => e.preventDefault()}
                >
                  标题
                </label>
                <input
                  id={titleId}
                  ref={title}
                  placeholder="需要完成什么？"
                  value={task.title}
                  aria-invalid={error}
                  aria-describedby={error ? errorId : undefined}
                  onChange={(e) => {
                    invalid(false);
                    set({ ...task, title: e.target.value });
                  }}
                />
                {error && (
                  <span id={errorId} role="alert">
                    请输入任务标题
                  </span>
                )}
                <label htmlFor={descriptionId} onClick={(e) => e.preventDefault()}>
                  描述
                </label>
                <textarea
                  id={descriptionId}
                  placeholder="添加详情、步骤或链接…"
                  value={task.description}
                  onChange={(e) => set({ ...task, description: e.target.value })}
                />
                <div className="tb-actions">
                  <Attach task={task} update={set} />
                  <Files task={task} update={set} />
                </div>
              </div>
              <Fields task={task} update={set} />
            </div>
            <footer>
              <label>
                <Switch.Root className="tb-repeat" checked={again} onCheckedChange={repeat}>
                  <Switch.Thumb />
                </Switch.Root>
                继续创建
              </label>
              <div className="tb-spacer" />
              <Dialog.Close>取消</Dialog.Close>
              <button className="tb-primary" type="submit">
                创建任务
              </button>
            </footer>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Detail({
  task,
  tasks,
  open,
  update,
  title,
}: {
  task: Task;
  tasks: Task[];
  open: (id: number | null) => void;
  update: (task: Task) => void;
  title: string;
}) {
  const index = tasks.indexOf(task),
    name = owners[task.owner];
  const [step, setStep] = useState<string | null>(null),
    [message, setMessage] = useState("");
  const { notify } = useFrame();
  const exit = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    exit.current?.focus({ preventScroll: true });
  }, []);
  function comment() {
    if (!message.trim()) return;
    update({ ...task, comments: task.comments + 1, messages: [...task.messages, message.trim()] });
    setMessage("");
  }
  return (
    <div
      className="tb-detail"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.defaultPrevented) {
          e.stopPropagation();
          open(null);
        }
      }}
    >
      <div className="tb-bar">
        <button onClick={() => open(null)}>收件箱</button>/<button onClick={() => open(null)}>{title}</button>/
        <b>
          #{task.id} {task.title}
        </b>
        <button
          className="tb-star"
          aria-label="收藏任务"
          aria-pressed={task.starred}
          onClick={() => update({ ...task, starred: !task.starred })}
        >
          <Star size={15} />
        </button>
        <span className="tb-spacer" />
        {index + 1} / {tasks.length}
        <button disabled={!index} aria-label="上一项" onClick={() => open(tasks[index - 1].id)}>
          <ChevronUp size={15} />
        </button>
        <button
          disabled={index === tasks.length - 1}
          aria-label="下一项"
          onClick={() => open(tasks[index + 1].id)}
        >
          <ChevronDown size={15} />
        </button>
        <button ref={exit} aria-label="关闭任务" onClick={() => open(null)}>
          <X size={16} />
        </button>
      </div>
      <div className="tb-content">
        <article>
          <input
            className="tb-title"
            aria-label="任务标题"
            defaultValue={task.title}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            onBlur={(e) => {
              e.target.value = e.target.value.trim() || task.title;
              update({ ...task, title: e.target.value });
            }}
          />
          <textarea
            aria-label="任务描述"
            rows={1}
            placeholder="添加描述…"
            value={task.description}
            onChange={(e) => update({ ...task, description: e.target.value })}
          />
          <div className="tb-actions">
            <Attach task={task} update={update} />
            <button
              onClick={async () => {
                try {
                  if (task.id >= 112) {
                    await navigator.clipboard.writeText(task.title);
                    notify("任务标题已复制");
                    return;
                  }
                  const url = new URL(location.href);
                  const hash = new URLSearchParams(url.hash.slice(1));
                  hash.set("task", String(task.id));
                  url.hash = hash.toString();
                  await navigator.clipboard.writeText(url.href);
                  notify("链接已复制");
                } catch {
                  notify("无法复制链接");
                }
              }}
            >
              <Copy size={14} />
              {task.id >= 112 ? "复制标题" : "复制链接"}
            </button>
            <Files task={task} update={update} />
          </div>
          <section>
            <h3>
              子任务{" "}
              <small>
                {task.steps.filter((s) => s.done).length}/{task.steps.length}
              </small>
            </h3>
            {task.steps.map((s, i) => (
              <button
                key={i}
                aria-pressed={s.done}
                onClick={() =>
                  update({ ...task, steps: task.steps.map((v, j) => (i === j ? { ...s, done: !s.done } : v)) })
                }
              >
                {s.done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                <span>{s.title}</span>
              </button>
            ))}
            {step === null ? (
              <button onClick={() => setStep("")}>
                <Plus size={15} />
                添加子任务
              </button>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (step.trim()) {
                    update({ ...task, steps: [...task.steps, { title: step.trim(), done: false }] });
                    setStep(null);
                  }
                }}
              >
                <input
                  autoFocus
                  aria-label="子任务标题"
                  value={step}
                  onChange={(e) => setStep(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.stopPropagation();
                      setStep(null);
                    }
                  }}
                />
                <button>添加</button>
                <button type="button" onClick={() => setStep(null)}>
                  取消
                </button>
              </form>
            )}
          </section>
          <section>
            <h3>
              动态
              <span className="tb-spacer" />
              <button onClick={() => update({ ...task, subscribed: !task.subscribed })}>
                {task.subscribed ? "取消订阅" : "订阅"}
              </button>
            </h3>
            <p>
              <Avatar name="Alex Morgan" />
              Alex Morgan 创建了任务
            </p>
            {task.owner > 0 && (
              <p>
                <Avatar name={name} />
                已分配给 {name}
              </p>
            )}
            {task.messages.map((msg, i) => {
              const sample = i === 0 && task.id < 112;
              const author = sample ? "Lea Braun" : "Alex Morgan";
              return (
                <div key={i} className="tb-message">
                  <p>
                    <Avatar name={author} />
                    <b>{author}</b>
                    {sample ? "昨天" : "刚刚"}
                  </p>
                  {msg}
                </div>
              );
            })}
            <div className="tb-comment">
              <textarea
                aria-label="评论"
                placeholder="发表评论…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) comment();
                }}
              />
              <div className="tb-actions">
                <Attach task={task} update={update} compact />
                <button className="tb-primary" aria-label="发送评论" disabled={!message.trim()} onClick={comment}>
                  <ArrowUp size={15} />
                </button>
              </div>
            </div>
          </section>
        </article>
        <aside>
          <h3>详情</h3>
          <Fields task={task} update={update} />
          <p>
            #{task.id} · {task.id < 112 ? "3 天前" : "刚刚"}创建
          </p>
        </aside>
      </div>
    </div>
  );
}
