import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Composer, DEFAULT_COMPOSER_SETTINGS } from "../ai-chat-shell/composer";
import { Icon } from "../ai-chat-shell/icons";
import { Skel } from "../ai-chat-shell/app-shell";
import { Actions, Mark, Tool } from "./controls";
import { decisions, example, team, type Owner, type Run } from "./run";

function Reply({ text, children }: { text: string; children?: ReactNode }) {
  const [length, setLength] = useState(0);
  useEffect(() => {
    let cursor = 0;
    const timer = window.setInterval(() => {
      cursor += 6;
      setLength(cursor);
      if (cursor >= text.length) window.clearInterval(timer);
    }, 58);
    return () => window.clearInterval(timer);
  }, [text]);
  return <div className="ar-message"><p>{text.slice(0, length)}</p>{length >= text.length && children}</div>;
}

type ThreadProps = {
  run: Run; prompt: string; loading: boolean; open: (index: number) => void;
  send: (text: string) => void; navigate: (name: string) => void;
};

export function Thread({ run, prompt, loading, open, send, navigate }: ThreadProps) {
  const [draft, setDraft] = useState("");
  const thread = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  useLayoutEffect(() => {
    const el = thread.current!;
    const scroll = () => { if (follow.current) el.scrollTop = el.scrollHeight; };
    const content = new MutationObserver(scroll);
    const size = new ResizeObserver(scroll);
    content.observe(el, { childList: true, subtree: true, characterData: true });
    size.observe(el);
    scroll();
    return () => { content.disconnect(); size.disconnect(); };
  }, []);
  const review = run.answers.publisher?.id === "review";
  const suggestions = (options: string[]) => <div>{options.map(text =>
    <button key={text} type="button" className="ar-suggestion" onClick={() => send(text)}>
      <Icon name="chevronRight" size={12} />{text}
    </button>)}</div>;
  function question(owner: Owner) {
    const answer = run.answers[owner];
    if (!answer && run.waiting !== owner) return null;
    const index = team.findIndex(m => m.id === owner);
    const member = team[index];
    return <Reply text={decisions[owner].text}>
      <div className="ar-block">
        <button type="button" className="ar-who" onClick={() => open(index)}>
          <Mark agent={member} />{member.name}<Icon name="chevronRight" size={12} />
        </button>
        {answer ? <span className="ar-answer"><Icon name="tick" size={13} />{answer.label}</span> : <>
          <b>{decisions[owner].question}</b>
          <Actions owner={owner} run={run} />
        </>}
      </div>
    </Reply>;
  }
  return <>
    <header>
      <span className="ar-logo"><Mark agent={team[0]} animate /></span><b>助手</b>
      <Tool label="历史记录" icon="clock" action={() => navigate("历史记录")} />
      <Tool label="新对话" icon="pencil" action={() => navigate("新对话")} />
    </header>
    <div className="ar-thread" ref={thread} role="log" aria-live="polite" aria-label="对话记录"
      onScroll={event => {
        const el = event.currentTarget;
        follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
      }}>
      {loading ? <>
        <Skel width={220} height={30} radius={12} className="ar-right" />
        <div className="ar-message">{[290, 250, 270, 160].map(width => <Skel key={width} width={width} height={9} />)}</div>
      </> : !prompt ? <div className="ar-message">
        <p>智能体已就绪。告诉我你需要什么，我来拆分任务。你可以在右侧查看每个智能体的进度。</p>
        {suggestions([example, "总结本周的客户流失情况"])}
      </div> : <>
        <div dir="auto" className="ar-user ar-right">{prompt}</div>
        {run.planned && <Reply text="好的。研究员会先收集数据，分析师据此制作图表，撰稿人再编写幻灯片。发布员会核对报告中的数字，发送前我会请你确认。" />}
        {question("research")}
        {question("analyst")}
        {question("publisher")}
        {run.finished && <Reply text={review ? "草稿已保存，尚未发送。你可以告诉我要修改的地方，或在审阅后批准发送。" : "报告已发送给 6 位董事会成员，并已保存到云盘。"}>
          <button type="button" className="ar-file" onClick={() => navigate("Q4 董事会报告.pdf")}>
            <span><Icon name="note" size={16} /></span><b>Q4 董事会报告.pdf</b><small>12 页</small>
          </button>
          {suggestions(review ? ["精简为 8 页", "立即发送"] : ["总结董事会可能提出的问题", "安排后续会议"])}
        </Reply>}
      </>}
    </div>
    <div className="ar-compose">
      <Composer tray={false} placeholder="输入问题或使用 / 调用命令…" value={draft} onValueChange={setDraft}
        onSend={send} sendDisabled={loading} defaultSettings={{ ...DEFAULT_COMPOSER_SETTINGS, model: "auto" }} />
    </div>
  </>;
}
