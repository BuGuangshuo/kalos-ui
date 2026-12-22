import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FileCode2, Folder } from "lucide-react";
import { AIToolIcon } from "@/components/ai-tool-icons";
import { Progress } from "@/components/ui/progress";
import { AgentTimeSplit } from "@/registry/kalos/blocks/agent-overview/time-split";
import "@/registry/kalos/blocks/agent-overview/styles.css";
import "./feature-illustrations.css";

const installSteps = [1400, 1100, 5200];
const treeRows = [
  { icon: Folder, width: 38 },
  { icon: Folder, width: 84 },
  { icon: FileCode2, width: 58 },
  { icon: FileCode2, width: 46 },
  { icon: FileCode2, width: 0 },
  { icon: Folder, width: 30 },
];
const tokenSteps = [
  { color: "#0060E2", radius: 6 },
  { color: "#0060E2", radius: 14 },
  { color: "#E0157E", radius: 14 },
  { color: "#E0157E", radius: 3 },
  { color: "#13B3A0", radius: 3 },
  { color: "#13B3A0", radius: 8 },
];
const tokenDurations = tokenSteps.map((_, i) => (i === tokenSteps.length - 1 ? 2800 : 2000));
const swatches = ["#0060E2", "#6E56CF", "#E0157E", "#F28A2E", "#13B3A0"];

function usePreviewLoop(durations: number[]) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    let timer: number;
    function play(index: number) {
      setStep(index);
      timer = window.setTimeout(() => play((index + 1) % durations.length), durations[index]);
    }
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) play(0);
    });
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [durations]);
  return { ref, step };
}

function Bar({ width }: { width: number }) {
  return <span className="kh-placeholder" style={{ width }} />;
}

export function InstallDemo() {
  const { ref, step } = usePreviewLoop(installSteps);
  return (
    <div className="kh-editor" ref={ref} aria-hidden="true">
      <div className="kh-ide">
        <div className="kh-tree">
          <div className="kh-editor-head">
            <Bar width={58} />
          </div>
          <div className="kh-entries">
            {treeRows.map(({ icon: Icon, width }, i) => {
              if (!width && !step) return null;
              return (
                <div
                  key={i}
                  data-file={Icon === FileCode2}
                  data-new={!width}
                  data-open={!width && step === 2}
                >
                  <Icon size={16} strokeWidth={1.6} />
                  {width ? (
                    <Bar width={width} />
                  ) : (
                    <>
                      kalos-tooltip.tsx<span>新</span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div>
          <div className="kh-editor-head">
            <Bar width={84} />
          </div>
          <div className="kh-editor-tabs">
            <div data-active={step !== 2}>
              <div>Terminal</div>
              <code>
                <span>npx</span> kalosui add tooltip{step === 1 && <span>✔ 安装完成</span>}
              </code>
            </div>
            <div data-active={step === 2}>
              <div>kalos-tooltip.tsx</div>
              <ol>
                {[92, 0, 168, 0, 140, 104, 150, 128, 64].map((width, i) => (
                  <li key={i}>
                    <span>{i + 1}</span>
                    {width > 0 && (
                      <span
                        className="kh-placeholder"
                        style={{
                          width,
                          marginLeft: i === 7 ? 32 : i > 4 ? 16 : 0,
                          transitionDelay: i * 60 + "ms",
                        }}
                      />
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TokenDemo() {
  const { ref, step } = usePreviewLoop(tokenDurations);
  const { color, radius } = tokenSteps[step];
  const primary = step % 2 === 0;
  return (
    <div className="kh-editor kh-token-demo" ref={ref} aria-hidden="true">
      <div
        className="kh-token-panel"
        style={{ "--accent-demo": color, "--radius-demo": radius + "px" } as CSSProperties}
      >
        <div className="kh-token-preview">
          <Bar width={120} />
          {[132, 104, 148].map((width, i) => (
            <div key={width}>
              <i data-checked={i !== 1} />
              <Bar width={width} />
            </div>
          ))}
          <span className="kh-token-progress" />
          <div className="kh-token-actions">
            {["保存", "取消"].map((label, i) => (
              <span key={label}>
                {label}
                {primary === (i === 0) && (
                  <span className="kh-token-outline">
                    <i />
                    <i />
                    <i />
                    <i />
                    <span>Button</span>
                    <span>
                      {primary ? "Fill" : "Radius"} <b>{primary ? color : radius}</b>
                    </span>
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
        <div className="kh-token-setting" data-active={primary}>
          <span>主色</span>
          <div>
            {swatches.map((value) => (
              <i key={value} style={{ color: value }} data-selected={color === value} />
            ))}
          </div>
          <code key={color}>{color}</code>
        </div>
        <div className="kh-token-setting" data-active={!primary}>
          <span>圆角</span>
          <div className="kh-token-track">
            <span style={{ width: (radius / 16) * 100 + "%" }} />
          </div>
          <code key={radius}>{radius}px</code>
        </div>
      </div>
    </div>
  );
}

const assistantFrames = [
  { duration: 750 },
  { duration: 950 },
  { duration: 1100, status: "正在检索组件库…" },
  { duration: 1100, status: "正在查阅文档…" },
  { duration: 1100, status: "正在安装进度清单…" },
  { duration: 1400, completed: 1, highlight: true },
  { duration: 100, completed: 2, highlight: true },
  { duration: 1300, completed: 2 },
  { duration: 1400, completed: 3 },
  { duration: 2800, completed: 4 },
  { duration: 500, completed: 1 },
];
const assistantDurations = assistantFrames.map((frame) => frame.duration);
const tasks = ["创建工作区", "邀请团队成员", "连接数据源", "发布第一份报告"];
const week = [
  { id: "working", label: "执行任务", ms: 688 * 60000 },
  { id: "tools", label: "调用工具", ms: 552 * 60000 },
  { id: "review", label: "审核", ms: 480 * 60000 },
  { id: "idle", label: "空闲", ms: 320 * 60000 },
];

function formatAgentTime(ms: number) {
  const minutes = Math.round(ms / 60000);
  const hours = Math.floor(minutes / 60);
  return minutes % 60 ? `${hours}小时${minutes % 60}分` : `${hours}小时`;
}

function Checklist({ completed, highlight }: { completed: number; highlight: boolean }) {
  return (
    <div className="kh-check-slot" data-loaded={completed > 0}>
      <div className="kh-check-loading">
        <Bar width={100} />
        <Bar width={224} />
        {[148, 106, 132, 118].map((width) => (
          <div key={width}>
            <i />
            <Bar width={width} />
          </div>
        ))}
      </div>
      {completed > 0 && (
        <div className="kh-checklist" data-highlight={highlight}>
          <span className="kh-check-tag">进度清单</span>
          <div>
            新手引导
            <span>
              {completed}
              <span>/{tasks.length}</span>
            </span>
          </div>
          <Progress aria-label="新手引导" value={(completed / tasks.length) * 100} />
          <ul>
            {tasks.map((task, index) => (
              <li key={task} data-complete={index < completed}>
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <path
                    d="m4.5 8.2 2.2 2.3 4.9-5"
                    pathLength="1"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{task}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function AssistantDemo() {
  const { ref, step } = usePreviewLoop(assistantDurations);
  const { status, completed = 0, highlight = false } = assistantFrames[step];
  return (
    <div className="kh-editor kh-assistant" ref={ref} inert lang="zh-CN">
      <div className="kh-ide">
        <div className="kh-tree">
          <div className="kh-editor-head">
            <span className="kh-agent-mark" data-busy={!!status}>
              <AIToolIcon tool="codex" />
            </span>
            ChatGPT
          </div>
          <div className="kh-thread">
            <p data-visible={step > 0}>帮我在首页添加新手引导清单。</p>
            <div>
              {status && (
                <span key={status} className="kh-tool-step">
                  {status}
                </span>
              )}
              <div data-visible={completed > 0}>
                <span>已使用 3 个工具</span>
                <p data-visible={completed > 0 && !highlight}>
                  已在图表上方添加<b>进度清单</b>，并适配了深浅两种主题。
                </p>
              </div>
            </div>
          </div>
        </div>
        <div>
          <div className="kh-editor-head">
            <span>工作区</span>
            <span>/</span>首页
          </div>
          <div className="kh-agent-page">
            <Checklist completed={completed} highlight={highlight} />
            <div className="kao">
              <AgentTimeSplit title="本周智能体用时" slices={week} formatDuration={formatAgentTime} live />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
