"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AgentMark, ThreadSkeleton, ToolGroup, type ToolRun } from "../ai-chat-shell/thread-ui";
import { Icon } from "../ai-chat-shell/icons";
import { FileChips, FileGlyph } from "../ai-chat-shell/workspace";
import {
  AWAY_QUESTIONS,
  AWAY_TASKS,
  BRIEF_TOOLS,
  DEPLOY_REPLY,
  LOAD_TOOLS,
  QUESTIONS,
  STAGING_REPLY,
  STAGING_REQUEST,
  STAGING_TOOLS,
  STORY,
  TASKS,
  streamedText,
  taskProgress,
  type TaskId,
} from "./story";
import { TaskRing } from "./task-ring";
import type { ConversationProps, ThreadEntry } from "./thread-types";

export type { ThreadEntry } from "./thread-types";
type AskId = keyof typeof QUESTIONS;

function TaskCard({ id, entries, open }: { id: TaskId; entries: readonly ThreadEntry[]; open: (id: string) => void }) {
  const task = taskProgress(id, entries);
  return (
    <div className="ac-th-card at-task">
      <TaskRing step={task.step} total={task.total} />
      <span className="ac-th-task__main">
        <span className="at-task-title">{task.title}</span>
        <span className="at-task-status">{task.status}</span>
      </span>
      <span className="ac-th-task__steps ac-num">
        {task.step}/{task.total}
      </span>
      <button
        type="button"
        className="at-quiet"
        onClick={() => open(id)}
        aria-label={`打开${task.title}，${task.status}，${task.step}/${task.total} 步`}
      >
        打开
      </button>
    </div>
  );
}

function Asked({ id, entries, onShow }: { id: AskId; entries: ThreadEntry[]; onShow: (id: string) => void }) {
  const answer = entries.find((entry) => entry.answerTo === id || entry.answerTo === QUESTIONS[id]);
  function show() {
    if (answer) document.getElementById(`at-answer-${answer.id}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    else onShow(id);
  }
  return (
    <button type="button" className="at-asked" data-answered={!!answer} onClick={show}>
      <i aria-hidden="true" />
      <span>
        提问：<b>{QUESTIONS[id]}</b>
      </span>
      <small>· {answer ? "已在下方回答" : "等待中"}</small>
    </button>
  );
}

function UserBubble({
  text,
  children,
  queued,
  answerTo,
  id,
}: {
  text: string;
  children?: ReactNode;
  queued?: boolean;
  answerTo?: string;
  id?: string;
}) {
  return (
    <div className="ac-th-user" id={id} data-status={queued ? "queued" : "sent"}>
      <span className="ac-sr">你说：</span>
      {answerTo ? <span className="at-answer-caption">已回答：{QUESTIONS[answerTo as AskId] ?? answerTo}</span> : null}
      {text ? (
        <p className="ac-th-user__bubble" dir="auto">
          {text}
        </p>
      ) : null}
      {queued ? (
        <span className="ac-th-user__state">
          <Icon name="clock" size={12} />
          等待发送
        </span>
      ) : null}
      {children}
    </div>
  );
}

function AwaySummary({
  onTask,
  onTasks,
  onAsk,
  onInbox,
  onRead,
  time,
}: {
  onTask: (id: string) => void;
  onTasks: () => void;
  onAsk: (id: string) => void;
  onInbox: () => void;
  onRead: () => void;
  time: string;
}) {
  return (
    <>
      <section className="at-away" aria-label="离开期间">
        <header>
          <strong>你离开期间</strong>
          <span>3 项已完成 · 2 项待决定</span>
        </header>
        <ul>
          {AWAY_TASKS.map((id) => (
            <li key={id}>
              <button className="at-away-row" type="button" onClick={() => onTask(id)}>
                <TaskRing step={TASKS[id].step} total={TASKS[id].total} />
                <span>{TASKS[id].title}</span>
                <small>{TASKS[id].status}</small>
              </button>
            </li>
          ))}
          {AWAY_QUESTIONS.map((id) => (
            <li key={id}>
              <button className="at-away-row" type="button" onClick={() => onAsk(id)}>
                <i aria-hidden="true" />
                <span>{QUESTIONS[id]}</span>
                <b>待决定</b>
              </button>
            </li>
          ))}
        </ul>
        <footer>
          <button className="ac-th-link" type="button" onClick={onTasks}>
            打开任务
            <Icon name="arrowUpRight" size={12} />
          </button>
          <button className="ac-th-link" type="button" onClick={onInbox}>
            打开收件箱
            <Icon name="arrowUpRight" size={12} />
          </button>
        </footer>
      </section>
      <div className="at-divider">
        <span className="ac-th-divider__label" suppressHydrationWarning>
          {time} 以来的新消息
        </span>
        <i />
        <button type="button" className="ac-th-link" onClick={onRead}>
          标为已读
        </button>
      </div>
    </>
  );
}

function TimelineText({ children, typing }: { children: ReactNode; typing?: boolean }) {
  return (
    <div className="ac-th-text" dir="auto">
      <p>
        {children}
        {typing ? <span className="ac-th-caret" aria-hidden="true" /> : null}
      </p>
    </div>
  );
}

function Transcript({
  mode,
  entries,
  streaming,
  stopped,
  online,
  onStoryState,
  onOpenTask,
  onOpenArtifact,
  onOpenInbox,
  onOpenTasks,
  onShowDecision,
  onNewChat,
}: ConversationProps) {
  const live = mode === "live" || mode === "data" || mode === "scrolled";
  const away = mode === "away" || mode === "scrolled";
  const offline = mode === "offline";
  const error = mode === "error";
  const empty = mode === "empty";
  const loading = mode === "loading";
  const [at] = useState(() => Date.now());
  const [read, setRead] = useState(false);
  const [elapsed, setElapsed] = useState(live ? 0 : STORY.done);
  const [retriedTools, setRetriedTools] = useState(false);
  const [retriedUser, setRetriedUser] = useState(false);
  const [manualAway, setManualAway] = useState(false);
  const [jumpVisible, setJumpVisible] = useState(false);
  const [newLines, setNewLines] = useState(0);
  const log = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const following = useRef(mode !== "scrolled" && mode !== "away");
  const lastHeight = useRef<number | null>(null);
  const initialAnchor = useRef(true);
  const timeLeft = useRef(0);

  const failedTools = error && !retriedTools;
  const paused = offline && (!online || stopped);
  const animated = live;
  const retryDuration = 1600;
  const retrying = retriedTools && elapsed < retryDuration;
  const writing = !stopped && ((animated && elapsed >= STORY.tools && elapsed < STORY.done) || paused || retrying);
  const hasDecision = !empty && !loading && !error && !paused && (away || elapsed >= STORY.decision);
  const queueAsked = mode === "scrolled" && elapsed >= STORY.decision;
  const report = useEffectEvent(onStoryState);
  useEffect(() => {
    report(hasDecision, writing, queueAsked);
  }, [hasDecision, writing, queueAsked]);

  useEffect(() => {
    if ((!animated && !retriedTools) || stopped) return;
    const end = retriedTools ? retryDuration : STORY.done;
    const started = performance.now() - timeLeft.current;
    const timer = window.setInterval(() => {
      const value = Math.min(end, performance.now() - started);
      timeLeft.current = value;
      setElapsed(value);
      if (value === end) window.clearInterval(timer);
    }, 70);
    return () => window.clearInterval(timer);
  }, [animated, retriedTools, stopped]);

  useEffect(() => {
    let left: number | null = null;
    function onVisibility() {
      if (document.hidden) left = Date.now();
      else if (left !== null && Date.now() - left >= 300000) {
        setRead(false);
        setManualAway(true);
        left = null;
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  function jump() {
    following.current = true;
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
    setJumpVisible(false);
    setNewLines(0);
  }
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.key !== "End" ||
        event.defaultPrevented ||
        event.isComposing ||
        event.metaKey || event.ctrlKey || event.altKey ||
        !scroll.current?.getClientRects().length ||
        scroll.current.closest("[inert], [hidden]") ||
        (event.target instanceof Element &&
          event.target.closest("input,textarea,[contenteditable=true],[role=listbox],[role=dialog],[role=menu]"))
      )
        return;
      event.preventDefault();
      jump();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useLayoutEffect(() => {
    const view = scroll.current;
    const column = log.current;
    if (!view || !column || loading) return;
    function sync() {
      if (!view || !column) return;
      const full = view.scrollHeight;
      if (initialAnchor.current) {
        if (mode === "away")
          view.scrollTop = Math.max(0, (column.querySelector<HTMLElement>(".at-away")?.offsetTop ?? 0) - 56);
        if (mode === "scrolled") view.scrollTop = Math.min(100, Math.max(0, full - view.clientHeight - 140));
        initialAnchor.current = false;
      }
      if (following.current) view.scrollTop = full;
      else {
        if (lastHeight.current !== null && full > lastHeight.current) {
          const grew = full - lastHeight.current;
          setNewLines((previous) => previous + Math.ceil(grew / 22.4));
        }
        setJumpVisible(full - view.clientHeight - view.scrollTop > 55);
      }
      lastHeight.current = full;
    }
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(view);
    observer.observe(column);
    return () => observer.disconnect();
  }, [loading, mode]);

  function updateScroll() {
    const view = scroll.current;
    if (!view) return;
    const nearBottom = view.scrollHeight - view.clientHeight - view.scrollTop < 55;
    following.current = nearBottom;
    setJumpVisible(!nearBottom);
    if (nearBottom) setNewLines(0);
  }

  const showStory = mode !== "away" && !loading && !empty;
  const checking = elapsed - STORY.tools;
  const stagingTools: ToolRun[] = STAGING_TOOLS.map((tool) => {
    if (retriedTools && tool.id === "staging")
      return { ...tool, startedAt: 0, ms: retryDuration, status: retrying ? (stopped ? "stopped" : "running") : "done" };
    if (failedTools && tool.id === "staging")
      return { ...tool, ms: 30000, status: "failed", label: tool.label + " · 30 秒后超时" };
    if (animated && checking < (tool.ms ?? 0)) return { ...tool, startedAt: 0, status: stopped ? "stopped" : "running" };
    return tool;
  });
  const showSummary = !read && (mode === "away" || manualAway);
  const completeReply = !error && !paused;
  const reply = paused
    ? "预发布环境已就绪，压测也通过了。有一件事需要你来决定：接入服务用哪种队列。"
    : streamedText(STAGING_REPLY, elapsed, STORY.text, 2450);
  const files = (names: string[]) => (
    <div className="ac-th-files">
      <FileChips names={names} onOpen={onOpenArtifact} />
    </div>
  );
  const ask = (id: AskId) => <Asked key={id} id={id} entries={entries} onShow={onShowDecision} />;

  return (
    <div className="ac-th-body at-thread">
      <div className="ac-th-scroll" ref={scroll} onScroll={updateScroll} tabIndex={0} aria-label="会话记录">
        <div
          className="ac-th-col"
          role="log"
          aria-label="会话"
          aria-live="polite"
          aria-busy={loading || writing || streaming}
          ref={log}
        >
          {loading ? <ThreadSkeleton /> : null}
          {empty && !entries.length ? (
            <div className="ac-th-empty">
              <div className="ac-empty-state">
                <span className="ac-empty-icon">
                  <Icon name="chatAdd" size={18} />
                </span>
                <p className="ac-empty-title">还没有对话</p>
                <p className="ac-empty-text">在这里查看你的消息、任务和待决定事项。</p>
                <div className="ac-empty-action">
                  <button type="button" className="ac-button" onClick={onNewChat}>
                    开始对话
                  </button>
                </div>
              </div>
            </div>
          ) : null}
          {!empty && !loading ? (
            <>
              <UserBubble text="早上好，这周优先处理 Northwind 的数据接入管道、客户端仪表盘和每周进展，同时继续推进 API 迁移。" />
              <div className="ac-th-agent">
                <AgentMark name="协调助手" at={at - 230 * 60000} />
                <ToolGroup tools={BRIEF_TOOLS} now={at} />
                <TimelineText>收到。我把工作分成了四项，并行推进。遇到需要你决定的事，我会在这里告诉你。</TimelineText>
                <TaskCard id="dashboard" entries={entries} open={onOpenTask} />
                <TaskCard id="migration" entries={entries} open={onOpenTask} />
              </div>
              <UserBubble text="数据接入服务的压测结果怎么样？" />
              <div className="ac-th-agent">
                <AgentMark name="协调助手" at={at - 70 * 60000} />
                <ToolGroup tools={LOAD_TOOLS} now={at} />
                <TimelineText>
                  每分钟 2 万条事件的测试通过了。P95 延迟低于 100 毫秒，错误率为 0.02%。超过每分钟 3 万条才开始积压，远高于
                  Northwind 的流量峰值。
                </TimelineText>
                {files(["load-test-results.csv", "ingest-design.md"])}
              </div>
              {showSummary ? (
                <AwaySummary
                  time={new Date(at - 60 * 60000).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
                  onTask={onOpenTask}
                  onTasks={onOpenTasks ?? (() => onOpenTask("auth"))}
                  onAsk={onShowDecision}
                  onInbox={onOpenInbox}
                  onRead={() => setRead(true)}
                />
              ) : null}
              {away ? (
                <>
                  <div className="ac-th-agent">
                    {mode === "away" ? <AgentMark name="协调助手" at={at - 42 * 60000} /> : null}
                    <TimelineText>
                      你离开期间，身份验证重构已合并并部署到预发布环境，用量页面已交付给 Northwind，Evalkit 文档也发布了。
                    </TimelineText>
                    {AWAY_TASKS.map((id) => (
                      <TaskCard key={id} id={id} entries={entries} open={onOpenTask} />
                    ))}
                  </div>
                  <div className="ac-th-agent">
                    <TimelineText>有两件事需要你决定，我才能继续。</TimelineText>
                    {AWAY_QUESTIONS.map(ask)}
                  </div>
                </>
              ) : null}
              {showStory && (error || elapsed >= STORY.request) ? <UserBubble text={STAGING_REQUEST} /> : null}
              {showStory && (error || elapsed >= STORY.tools) ? (
                <div className="ac-th-agent">
                  <AgentMark name="协调助手" at={at} busy={writing} />
                  <ToolGroup tools={stagingTools} now={retriedTools ? elapsed : checking} />
                  {reply && !error ? (
                    <TimelineText typing={writing && (paused || elapsed < STORY.card)}>{reply}</TimelineText>
                  ) : null}
                  {completeReply && elapsed >= STORY.card ? <TaskCard id="ingest" entries={entries} open={onOpenTask} /> : null}
                  {completeReply && elapsed >= STORY.decision ? ask("queue") : null}
                  {completeReply && elapsed >= STORY.plan ? (
                    <TimelineText typing={writing}>{streamedText(DEPLOY_REPLY, elapsed, STORY.plan, 950)}</TimelineText>
                  ) : null}
                  {completeReply && elapsed === STORY.done ? files(["deploy.yaml", "ingest-design.md"]) : null}
                  {stopped && (paused || retrying || (!retriedTools && elapsed < STORY.done)) ? (
                    <span className="ac-th-stopped">
                      <i className="ac-th-stopped__mark" />
                      已停止
                    </span>
                  ) : null}
                  {retriedTools && !retrying ? (
                    <TimelineText>预发布集群已恢复连接，检查通过。选好队列后就可以部署。</TimelineText>
                  ) : null}
                  {failedTools ? (
                    <div className="at-error">
                      <Icon name="alert" size={14} />
                      <span>暂时无法连接到预发布集群，检查已在 30 秒后超时。</span>
                      <button
                        className="at-quiet"
                        type="button"
                        onClick={() => {
                          timeLeft.current = 0;
                          setElapsed(0);
                          setRetriedTools(true);
                        }}
                      >
                        <Icon name="redo" size={13} />
                        重试
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
              {offline ? <UserBubble text="如果回放测试没问题，就用 Kafka。我午饭后确认。" queued={!online} /> : null}
              {error ? (
                <UserBubble text="顺便把压测数据发给 Dana。">
                  {!retriedUser ? (
                    <span className="ac-th-user__state">
                      <Icon name="alert" size={12} className="ac-th-errmark" />
                      发送失败 ·{" "}
                      <button className="ac-th-link" type="button" onClick={() => setRetriedUser(true)}>
                        重试
                      </button>
                    </span>
                  ) : null}
                </UserBubble>
              ) : null}
            </>
          ) : null}
          {entries.map((entry, index) =>
            entry.role === "user" ? (
              <UserBubble
                key={entry.id}
                id={`at-answer-${entry.id}`}
                text={entry.text}
                queued={entry.status === "queued"}
                answerTo={entry.answerTo}
              >
                {entry.attachments?.length ? (
                  <ul className="ac-th-user__files" aria-label="附件">
                    {entry.attachments.map((name, i) => (
                      <li key={i} className="ac-th-file">
                        <FileGlyph name={name} />
                        <span>{name}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </UserBubble>
            ) : (
              <div key={entry.id} className="ac-th-agent">
                <AgentMark name="协调助手" at={at} busy={streaming && index === entries.length - 1} />
                <TimelineText typing={streaming && index === entries.length - 1}>{entry.text}</TimelineText>
                {entry.status === "stopped" ? (
                  <span className="ac-th-stopped">
                    <i className="ac-th-stopped__mark" />
                    已停止
                  </span>
                ) : null}
              </div>
            ),
          )}
        </div>
      </div>
      {jumpVisible ? (
        <button type="button" className="ac-th-jump" onClick={jump} aria-keyshortcuts="End">
          <Icon name="arrowDown" size={14} />
          回到最新{newLines ? <span className="ac-th-jump__count">{newLines} 行新消息</span> : null}
          {writing || streaming ? <span className="ac-th-jump__live" aria-label="正在回复" /> : null}
        </button>
      ) : null}
    </div>
  );
}

export function Conversation(props: ConversationProps) {
  return <Transcript key={props.mode} {...props} />;
}
