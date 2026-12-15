import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Skel } from "../ai-chat-shell/app-shell";
import { Composer, DEFAULT_COMPOSER_SETTINGS } from "../ai-chat-shell/composer";
import { Icon } from "../ai-chat-shell/icons";
import { example } from "./data";
import { Mark, Sheets, Tool } from "./elements";
import type { Run } from "./run";
import type { AgentAiWorkflowBuilderProps } from "./index";

function Message({ text, duration, delay = 0 }: { text: string; duration: number; delay?: number }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const start = performance.now() + delay;
    const tick = (time: number) => {
      const elapsed = Math.max(0, time - start);
      setProgress(Math.min(1, elapsed / duration));
      if (elapsed < duration) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [delay, duration]);
  if (!progress) return null;
  const visible = text.slice(0, Math.ceil(text.length * progress));
  const lines = visible.split("\n");
  function rich(line: string) {
    return line.split("*").map((part, i) => i % 2 ? <b key={i}>{part}</b> :
      part.split("`").map((word, j) => j % 2 ? <code key={j}>{word}</code> : word));
  }
  const items = lines.filter(line => line.startsWith("-"));
  return <div className="cw-message" data-typing={progress < 1 || undefined}>
    <p>{rich(lines[0])}</p>
    {items.length > 0 && <ol>{items.map((line, i) => <li key={i}>{rich(line.slice(1))}</li>)}</ol>}
    {lines.length > items.length + 1 && <p>{rich(lines.at(-1)!)}</p>}
  </div>;
}

const plan = "好的。*采集*步骤会在每周一读取表格里的创意。没有简报的创意交给*跟进*步骤，发邮件向负责人索要简报。*生成*步骤为其余创意撰写并检查帖子。通过检查的帖子进入*排期*，连同发布日期写回表格。未通过的帖子会发到 Slack 等待*审核*。";
const fix = "两篇帖子都被送到了 Slack 等待审核。我找到了原因。\n-*撰写帖子的输入为空*。提示词读取了表格中不存在的 `Idea`、`Platform` 和 `Notes` 列，生成的帖子只有占位符。现在改为从*内容*列读取简报。\n-*写回并排期*会按 `row_number` 匹配行，填入*发布日期*（周一至周五），并将*状态*更新为已排期。\n正在重新测试。";

type ThreadProps = Pick<AgentAiWorkflowBuilderProps, "onPrompt" | "onResolve" | "onNavigate"> & {
  run: Run; loading: boolean; prompt: string; start: (text: string) => void; open: () => void;
};

function Suggestion({ text, onChoose }: { text: string; onChoose: (text: string) => void }) {
  return <button type="button" className="cw-suggestion" onClick={() => onChoose(text)}>
    <Icon name="chevronRight" size={12} />{text}
  </button>;
}

export function Thread({ run, loading, prompt, start, open, onPrompt, onResolve, onNavigate }: ThreadProps) {
  const thread = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const follow = useRef(true);
  useLayoutEffect(() => {
    const el = thread.current!;
    const scroll = () => { if (follow.current) el.scrollTop = el.scrollHeight; };
    const observer = new MutationObserver(scroll);
    observer.observe(el, { subtree: true, childList: true, characterData: true });
    const size = new ResizeObserver(scroll);
    size.observe(el);
    return () => { observer.disconnect(); size.disconnect(); };
  }, []);

  function send(text: string) {
    follow.current = true;
    onPrompt?.(text);
    start(text);
  }
  function resolve(yes: boolean) {
    follow.current = true;
    onResolve?.("live", yes ? "run" : "later");
    run.resolve(yes);
  }
  const passed = run.waiting || run.phase === "passed" || run.answer || run.updated;
  return <>
    <header className="cw-header">
      <span className="cw-logo"><Mark animated /></span><b>助手</b>
      <Tool label="历史记录" icon="clock" onClick={() => onNavigate?.("历史记录")} />
      <Tool label="新对话" icon="pencil" onClick={() => onNavigate?.("新对话")} />
    </header>
    <div className="cw-thread" ref={thread} role="log" aria-label="对话记录" aria-live="polite"
      onScroll={event => {
        const el = event.currentTarget;
        follow.current = el.scrollHeight - el.clientHeight - el.scrollTop < 40;
      }}>
      {loading ? <>
        <Skel width={220} height={30} radius={12} className="cw-right" />
        <div className="cw-message">{[290, 250, 270, 160].map(width => <Skel key={width} width={width} height={9} />)}</div>
      </> : !prompt ? <div className="cw-message">
        <p>告诉我哪些事情需要自动完成。我会在画布上搭建工作流，先用样例数据测试，等你确认后再使用真实数据。</p>
        <div>
          <Suggestion text={example} onChoose={send} />
          <Suggestion text="每周一检查内容日历，把缺少简报的创意发给负责人，其余帖子自动排期" onChoose={send} />
        </div>
      </div> : <>
        <div className="cw-user" dir="auto">{prompt}</div>
        <Message text={plan} duration={1100} delay={310} />
        {run.built && <Message text="7 个步骤已搭好。我会先用*样例数据*试跑一遍，不会改动内容日历里的原始数据。" duration={350} />}
        {run.built && run.phase !== "first" && run.phase !== "build" && <Message text={fix} delay={420} duration={1480} />}
        {passed && <Message duration={470} delay={470} text="测试通过。两篇帖子都走了*通过*分支，符合 Instagram 的长度要求，各带两个话题标签。这次用的是*样例数据*，没有读写真实表格。" />}
        {run.waiting ? <div className="cw-question">
          <b>要在内容日历上运行实测吗？</b>
          <span>将覆盖内容日历中两行的正文，同时更新这两行的发布日期和状态。</span>
          <div><button type="button" onClick={() => resolve(true)}><Icon name="run" size={13} />运行实测</button>
            <button type="button" onClick={() => resolve(false)}>暂不运行</button></div>
        </div> : run.answer && <div className="cw-question cw-answer"><Icon name="tick" size={13} />{run.answer}</div>}
        {run.phase === "later" && <div className="cw-message">
          <p>好的，表格没有改动。你可以随时发布工作流，或在这里运行实测。</p>
          <div>
            <Suggestion text="运行实测" onChoose={() => resolve(true)} />
            <Suggestion text="添加 LinkedIn 平台" onChoose={setDraft} />
          </div>
        </div>}
        {run.updated && <div className="cw-message">
          <p>两篇帖子已排期，分别在 <b>12 月 7 日周一</b>和 <b>12 月 9 日周三</b>的 9:00 发布。以后每周一 9:00 自动运行。</p>
          <button type="button" className="cw-file" onClick={open}><span><Sheets size={18} /></span><b>内容日历</b><small>已更新 2 行</small></button>
          <div>{["添加 LinkedIn 平台", "每次运行后通过 Slack 通知我"].map(text =>
            <Suggestion key={text} text={text} onChoose={setDraft} />)}</div>
        </div>}
      </>}
    </div>
    <div className="cw-compose">
      <Composer tray={false} placeholder="输入问题或使用 / 调用命令…" onSend={send} value={draft} onValueChange={setDraft}
        sendDisabled={loading} defaultSettings={DEFAULT_COMPOSER_SETTINGS} />
    </div>
  </>;
}
