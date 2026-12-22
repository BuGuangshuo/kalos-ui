"use client";

import { WorkspaceLogo } from "@/components/ui/kalos-workspace-logo";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Minus,
  MoveHorizontal,
  Navigation,
  AlertTriangle,
  ChartSpline,
  Workflow,
  SquarePen,
  FolderOpen,
  MessageCircle,
  CalendarDays,
  Star,
  Paperclip,
  Clock,
  Hand,
  Plus,
  FileText,
  ChevronDown,
} from "lucide-react";
import { Brand, Pixel, Rail, Usage, usageWorkspace, useElapsed } from "@/components/ui/kalos-usage-screen";
import { styleHref, styleText } from "@/components/ui/kalos-template-reveal-styles";

type Props = {
  children?: ReactNode;
  focus?: { x: number; y: number };
  zoom?: number;
  duration?: number;
  trigger?: "view" | "mount";
  replayKey?: string | number;
  onDone?: () => void;
  className?: string;
  style?: CSSProperties;
};

const screens = [
  "Usage",
  "Overview",
  "Workflow Builder",
  "Run Detail",
  "Kanban Board",
];
function MenuIcon({ index }: { index: number }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {
        [
          <path
            key="usage"
            d="M3 3v12q0 6 6 6h12M4 17l5-8q1-1 2 0l3 3q1 1 2 0l5-9"
          />,
          <g key="overview">
            {[
              [3, 3, 7, 10],
              [14, 3, 7, 6],
              [3, 17, 7, 5],
              [14, 13, 7, 9],
            ].map(([x, y, w, h]) => (
              <rect
                key={y * 24 + x}
                x={x}
                y={y}
                width={w}
                height={h}
                rx="2.4"
              />
            ))}
          </g>,
          <g key="builder">
            <rect x="3" y="2" width="8" height="4" rx="2" />
            <rect x="13" y="10" width="8" height="4" rx="2" />
            <rect x="4" y="18" width="8" height="4" rx="2" />
            <path d="M7 6q0 2 4 2h2q4 0 4 2m0 4v3q0 3-5 3" />
          </g>,
          ...[
            <path key="run" d="M7 14l3-4 4 3 3-4" />,
            <path key="board" d="M7 8v6m5-6v9m5-9v4" />,
          ].map((path) => (
            <g key={path.key}>
              <rect x="3" y="3" width="18" height="18" rx="5.5" />
              {path}
            </g>
          )),
        ][index]
      }
    </svg>
  );
}

export function KalosTemplateReveal({
  children,
  focus,
  zoom = 1.75,
  duration = 2800,
  trigger = "view",
  replayKey,
  onDone,
  className = "",
  style,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  useLayoutEffect(() => {
    done.current = onDone;
  }, [onDone]);
  const custom = children != null;
  useLayoutEffect(() => {
    const host = root.current!;
    const camera = host.querySelector<HTMLElement>(".ktv-camera")!;
    host.dataset.revealState = "pending";
    const animations: Animation[] = [];
    const time = Math.max(0, duration);
    const animate = (
      node: Element,
      frames: Keyframe[],
      start: number,
      length: number,
      easing = "cubic-bezier(.22,1,.36,1)",
    ) => {
      const a = node.animate(frames, {
        duration: time * length,
        delay: time * start,
        easing,
        fill: "backwards",
      });
      a.pause();
      animations.push(a);
      return a;
    };
    const gallery = !custom;
    const workspace = host.querySelector('[data-reveal="workspace"]');
    const film = animate(
      camera,
      gallery
        ? [
            { transform: "translate(96px,132px) scale(2.25)", opacity: 0, filter: "blur(4px)" },
            { offset: 0.08, opacity: 1, filter: "blur(0px)" },
            { offset: 0.22, transform: "translate(93px,63px) scale(2.25)", easing: "cubic-bezier(.7,0,.25,1)" },
            { offset: 0.48, transform: "translate(73px,5px) scale(1.68)" },
            { offset: 0.72, transform: "translate(70px,-4px) scale(1.64)", easing: "cubic-bezier(.65,0,.25,1)" },
            { transform: "none" },
          ]
        : !workspace
        ? [
            { transform: "scale(" + zoom + ")", filter: zoom === 1 ? "none" : "blur(9px)" },
            { offset: 0.21, filter: "blur(0px)" },
            {
              offset: 0.67,
              transform: "scale(" + (1 + (zoom - 1) * 0.84) + ")",
              easing: "cubic-bezier(.65,0,.2,1)",
            },
            { transform: "none" },
          ]
        : [
            {
              transform: "translate(96px,132px) scale(2.25)",
              opacity: 0,
              filter: "blur(10px)",
              easing: "ease-out",
            },
            {
              offset: 0.18,
              transform: "translate(93px,64px) scale(2.25)",
              opacity: 1,
              filter: "blur(0px)",
              easing: "cubic-bezier(.7,0,.25,1)",
            },
            { offset: 0.46, transform: "translate(72px,5px) scale(1.68)" },
            {
              offset: 0.72,
              transform: "translate(70px,-4px) scale(1.64)",
              easing: "cubic-bezier(.72,0,.16,1)",
            },
            { transform: "none" },
          ],
      0,
      1,
      "linear",
    );
    const parts = (name: string) =>
      host.querySelectorAll('[data-reveal="' + name + '"]');
    if (gallery) {
      const screen = host.querySelector(".ktv-screen")!;
      screen.querySelectorAll(".ktv-search, .ktv-slot, .ktv-divider").forEach((el, i) =>
        animate(el, [
          { opacity: 0, filter: "blur(4px)", translate: "0 8px" },
          { offset: 0.28, opacity: 1, filter: "blur(0px)", translate: "0 0" },
          { offset: 0.6, opacity: 1 },
          { offset: 0.72, opacity: 0 },
          { opacity: 1 },
        ], 0.035 + i * 0.012, 0.3, "linear"),
      );
      screen.querySelectorAll(".ktv-marker").forEach((el, i) =>
        animate(el, [{ opacity: 0 }, { opacity: 1 }], 0.615 + i * 0.05, 0.09),
      );
    } else {
      const rail = host.classList.contains("usage-showcase")
        ? host.querySelectorAll(".ac-nav .ac-item:not(.ac-chat-link)")
        : parts("rail");
      rail.forEach((el, i) =>
        animate(
          el,
          [
            { translate: "-130%", filter: "blur(4px)", opacity: 0 },
            { offset: 0.68, translate: "10%", opacity: 1, filter: "blur(0px)" },
            { translate: "0%" },
          ],
          0.12 + Math.min(i * 0.037, 0.42),
          0.22,
          "ease-out",
        ),
      );
    }
    parts("title").forEach((el, i) =>
      animate(
        el,
        [
          { clipPath: "inset(0 100% 0 0)", filter: "blur(6px)" },
          { clipPath: "inset(0)", filter: "blur(0px)" },
        ],
        (gallery ? 0.25 : 0.19) + Math.min(i * 0.06, 0.3),
        0.26,
      ),
    );
    for (const part of ["rise", "after"])
      parts(part).forEach((el, i) =>
        animate(
          el,
          [
            {
              translate:
                part === "rise" ? "0 36px" : custom ? "0 20px" : "-16px 0",
              filter: "blur(5px)",
              opacity: 0,
            },
            { translate: "0 0", filter: "blur(0px)", opacity: 1 },
          ],
          part === "rise"
            ? (gallery ? 0.28 : 0.32) + Math.min(0.055 * i, 0.36)
            : (gallery ? 0.74 : 0.78) + Math.min(0.022 * i, 0.1),
          part === "rise" ? 0.23 : 0.12,
        ),
      );
    const chart = host.querySelector(".ktv-trace");
    if (chart)
      animate(
        chart,
        gallery
          ? [
              { clipPath: "inset(-6px 100% -2px 0)" },
              { offset: 0.66, clipPath: "inset(-6px 40% -2px 0)" },
              { clipPath: "inset(-6px -2px -2px 0)" },
            ]
          : [{ clipPath: "inset(-2px 100% -2px 0)" }, { clipPath: "inset(-2px)" }],
        gallery ? 0.34 : 0.36,
        gallery ? 0.62 : 0.52,
        gallery ? "linear" : "ease-in-out",
      );
    film.onfinish = () => {
      host.dataset.revealState = "complete";
      done.current?.();
    };
    const play = () => {
      host.dataset.revealState = "running";
      animations.forEach((a) => a.play());
    };
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        play();
      }
    });
    if (trigger === "mount") play();
    else observer.observe(host);
    return () => {
      observer.disconnect();
      delete host.dataset.revealState;
      film.onfinish = null;
      animations.forEach((a) => a.cancel());
    };
  }, [duration, trigger, replayKey, custom, zoom]);
  return (
    <div
      ref={root}
      className={"kalos-template-reveal " + className}
      style={style}
    >
      <style href={styleHref} precedence="kalos">
        {styleText}
      </style>
      {custom ? (
        <div
          className="ktv-camera"
          style={{
            transformOrigin: (focus?.x ?? 0) + "px " + (focus?.y ?? 0) + "px",
          }}
        >
          {children}
        </div>
      ) : (
        <Gallery key={replayKey} />
      )}
    </div>
  );
}

function Gallery() {
  const [selection, set] = useState<number | null>(null);
  const index = selection ?? 0;
  const id = useId();
  return (
    <div className="ktv-scene">
      <div role="tablist" aria-label="模版" aria-orientation="vertical">
        {screens.map((name, i) => {
          return (
            <button
              type="button"
              key={name}
              id={id + i}
              role="tab"
              aria-selected={index === i}
              aria-controls={id}
              tabIndex={index === i ? 0 : -1}
              data-reveal="after"
              onClick={() => {
                if (i !== index) set(i);
              }}
              onKeyDown={(e) => {
                const next = (
                  {
                    ArrowDown: (i + 1) % 5,
                    ArrowUp: (i + 4) % 5,
                    Home: 0,
                    End: 4,
                  } as Record<string, number>
                )[e.key];
                if (next === undefined) return;
                e.preventDefault();
                if (next !== index) set(next);
                document.getElementById(id + next)?.focus();
              }}
            >
              <MenuIcon index={i} />
              {name}
            </button>
          );
        })}
      </div>
      <div className="ktv-window">
        <div className="ktv-camera">
          <div
            role="tabpanel"
            id={id}
            aria-labelledby={id + index}
            key={index}
            className="ktv-screen"
            data-initial={selection === null}
          >
            <Rail index={index} />
            <div className="ktv-page">
              {
                [
                  <Usage key="usage" />,
                  <Overview key="overview" />,
                  <Builder key="builder" />,
                  <Run key="run" />,
                  <Board key="board" />,
                ][index]
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
const activity =
  "0201100011000001211001212200212210012211001212100111110022221001112200222320021122103222201122221132213103222300332220032331012313200323131022223001223101231231023222113322201233222133222013233221232332132332212243310423332233234123333321333431133233123244411334321223312102332110";
function Heatmap() {
  const [day, choose] = useState<number | null>(null);
  return (
    <div
      className="ktv-grid"
      tabIndex={0}
      role="group"
      aria-label="聊天活跃度，方向键切换日期"
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const column = Math.min(
          39,
          Math.max(
            0,
            Math.floor((40 * (event.clientX - box.left)) / box.width + 0.1),
          ),
        );
        const row = Math.min(
          6,
          Math.max(0, Math.floor((7 * (event.clientY - box.top)) / box.height)),
        );
        choose(column * 7 + row);
      }}
      onFocus={() => choose(0)}
      onBlur={() => choose(null)}
      onPointerLeave={() => choose(null)}
      onKeyDown={(e) => {
        const delta = (
          { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 } as Record<
            string,
            number
          >
        )[e.key];
        if (delta) {
          e.preventDefault();
          choose(Math.max(0, Math.min(279, (day ?? 0) + delta)));
        }
      }}
    >
      {Array.from(activity, (level, i) => (
        <i key={i} data-level={level}>
          {i === day && (
            <span role="status">
              {[0, 1, 2, 5, 9][+level]} 次对话 ·{" "}
              {new Date(Date.UTC(2026, 1, 1 + i)).toLocaleDateString("zh-CN", {
                weekday: "short",
                month: "short",
                day: "numeric",
                timeZone: "UTC",
              })}
            </span>
          )}
        </i>
      ))}
    </div>
  );
}
function Overview() {
  const [approval, toggle] = useState(false);
  const [attached, attach] = useState(false);
  return (
    <div className="ktv-overview">
      <strong className="ktv-wordmark">
        <WorkspaceLogo />
        {usageWorkspace}
      </strong>
      <div className="ktv-card">
        <textarea aria-label="消息" placeholder="帮我想几个选题…" />
        <button
          type="button"
          aria-label="添加"
          aria-pressed={attached}
          onClick={() => attach(!attached)}
        >
          {attached ? <Paperclip /> : <Plus />}
        </button>
        <button
          type="button"
          aria-pressed={approval}
          onClick={() => toggle(!approval)}
        >
          <Hand /> 请求审批
        </button>
      </div>
      <div>
        <FolderOpen fill="#35bcff" color="#009aff" />
        　在文件夹中工作
      </div>
      <div className="ktv-card">
        <b>
          <CalendarDays /> 活跃度
        </b>
        <Heatmap />
        <span style={{ float: "right" }}>2 月至 11 月</span>
        872 次对话 · 214 个文件 · 38 项自动化
      </div>
      <div className="ktv-row">
        <div className="ktv-card">
          <ChartSpline /> 用量
          <br />
          <br />
          <strong>1,284</strong> / 2,000 点额度
          <hr />
          12 月 1 日重置
        </div>
        <div className="ktv-card">
          <FileText /> 为你生成的文件
          <br />
          <br />
          <FileText color="#2695ff" />
          　第三季度发布计划.md
          <br />
          <FileText color="#14bf77" />
          　渠道预算.csv
          <br />
          <FileText color="#14bf77" />
          　竞品定价.csv
        </div>
      </div>
    </div>
  );
}
const workflowSteps = [
  ["每周一 9:00", "排期", "每周定时启动"],
  ["读取内容选题", "Google Sheets", "读取标记为“选题”的行"],
  ["撰写帖子", "Sonnet 5.5", "每个选题生成一篇 Instagram 帖子"],
  ["检查帖子", "代码", "检查字数、话题和占位符"],
  ["写回表格并排期", "Google Sheets", "更新文案、日期和状态"],
  ["标记待审核", "Slack", "将未通过的帖子发到 #content"],
  ["索取简报", "Slack", "提醒负责人补充简报"],
];
const reply =
  "好的。读取步骤会在每周一从表格中获取选题。缺少简报的选题会转到跟进，请负责人补充信息。生成步骤会为其余选题撰写文案并逐条检查。通过检查的内容进入排期，发布日期会写回表格。未通过的内容会发到 Slack，交由团队审核。";
function Builder() {
  const t = useElapsed(5700, 40);
  const [zoom, scale] = useState(1);
  const [follow, track] = useState(true);
  const [logs, show] = useState(true);
  const offset = !follow
    ? 20
    : t < 2250
      ? 20
      : t < 2950
        ? -174
        : t < 4400
          ? -384
          : -182;
  const text = reply.slice(
    0,
    Math.max(0, Math.floor(((t - 440) * reply.length) / 1220)),
  );
  return (
    <div className="ktv-builder">
      <div>
        <div className="ktv-row">
          <b>
            <span className="ktv-badge">
              <Pixel pattern={0b010111101} color="#388aff" />
            </span>
            助手
          </b>
          <span className="ktv-actions">
            <span data-tip="历史记录" tabIndex={0} aria-label="历史记录">
              <Clock />
            </span>
            <span data-tip="新建工作流" tabIndex={0} aria-label="新建工作流">
              <SquarePen />
            </span>
          </span>
        </div>
        <div>
          每周一，把内容日历里的选题写成 Instagram 帖子，并安排在当周发布。
        </div>
        {text
          .split(/(读取|跟进|生成|排期|审核)/)
          .map((word, i) => (i % 2 ? <b key={i}>{word}</b> : word))}
        {t > 5200 && (
          <div className="ktv-end">
            已生成 7 个步骤。我会先用<b>示例数据</b>测试，原表格不会被修改。
          </div>
        )}
      </div>
      <div className="ktv-canvas" data-logs={logs}>
        <span className="ktv-card">
          <Workflow />
          　个人空间　/　
          <b>{t < 1550 ? "新建工作流" : "每周内容发布"}</b>
        </span>
        {t < 1550 ? (
          <div className="ktv-ghost">
            <i />
            <i />
            <i />
          </div>
        ) : (
          <div
            className="ktv-track"
            style={{
              transform: "translateX(" + offset + "px) scale(" + zoom + ")",
            }}
          >
            {workflowSteps.map(
              ([name, model, description], i) =>
                t >= [1550, 2120, 2500, 2910, 3370, 3900, 4330][i] && (
                  <div
                    className="ktv-node"
                    key={name}
                    style={{
                      left: [0, 238, 496, 734, 972, 972, 496][i],
                      top: i === 5 || i === 6 ? 160 : 0,
                    }}
                  >
                    {i !== 1 && i !== 3 && (
                      <small>
                        {["读取", "", "生成", "", "排期", "审核", "跟进"][i]}
                      </small>
                    )}
                    {i > 0 && (
                      <em>
                        {["", "", "有简报", "", "通过", "失败", "无简报"][i]}
                      </em>
                    )}
                    <div>
                      <span className="ktv-badge">
                        {i === 0 ? (
                          <Clock />
                        ) : i === 1 || i === 4 ? (
                          <FileText color="#12af67" />
                        ) : (
                          <Pixel pattern={0b010111101} color="#388aff" />
                        )}
                      </span>
                      <b>{name}</b>
                      <br />
                      {model}
                    </div>
                    {description}
                    <footer>尚未运行</footer>
                  </div>
                ),
            )}
          </div>
        )}
        <div className="ktv-tools">
          {[Minus, Plus, MoveHorizontal, Navigation].map((Icon, i) => (
            <button
              type="button"
              key={i}
              aria-label={["缩小", "放大", "适应画布", "跟随运行"][i]}
              aria-pressed={i === 3 ? follow : undefined}
              onClick={() =>
                i === 3
                  ? track(!follow)
                  : scale(
                      i === 2
                        ? 1
                        : Math.max(0.5, Math.min(1.5, zoom + (i ? 0.1 : -0.1))),
                    )
              }
            >
              <Icon />
            </button>
          ))}
        </div>
        <div className="ktv-log">
          <div>
            <button
              type="button"
              aria-expanded={logs}
              onClick={() => show(!logs)}
            >
              <ChevronDown />
              　日志
            </button>
            {logs && <div>暂无运行记录。测试时将使用示例数据。</div>}
          </div>
          <div>
            输出
            {logs && <div>运行工作流后可查看每个步骤的输入和输出。</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
const tasks = [
  "制定迁移计划",
  "读取数据库结构",
  "读取 14 个迁移文件",
  "编写迁移脚本 0042",
  "创建合并请求 #491",
  "审查代码变更",
  "运行测试套件",
  "撰写审查意见",
  "在预发布环境试运行",
  "在预发布环境重试",
  "补充缺失的索引",
  "更新合并请求 #491",
  "重新运行测试套件",
  "检查数据规则",
];
function GithubIcon() {
  return (
    <svg
      viewBox="2 2 20 20"
      fill="currentColor"
      width="18"
      height="18"
      aria-hidden="true"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12a10 10 0 0 0 6.84 9.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.6 9.6 0 0 1 12 6.82c.85 0 1.71.12 2.51.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 22 12c0-5.52-4.48-10-10-10Z" />
    </svg>
  );
}
function StepIcon({ kind, nested }: { kind: number; nested: boolean }) {
  if (kind === 1) return <GithubIcon />;
  if (kind === 2) return <Pixel pattern={0b101010101} color="var(--ktv-subagent)" />;
  if (!nested) return <Brand open />;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="var(--ktv-thinking)" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M12 3.5C10 1 6 2 6 5a3 3 0 0 0-2 4.5 3 3 0 0 0 0 5A3 3 0 0 0 6 19c0 3 4 4 6 1.5 2 2.5 6 1.5 6-1.5a3 3 0 0 0 2-4.5 3 3 0 0 0 0-5A3 3 0 0 0 18 5c0-3-4-4-6-1.5Z" />
      <rect x="9" y="9" width="6" height="6" rx="1.5" />
      <path d="M10 7v2m4-2v2m-4 6v2m4-2v2M7 10h2m-2 4h2m6-4h2m-2 4h2" />
    </svg>
  );
}
function Run() {
  const elapsed = useElapsed(19000, 200);
  const seconds = Math.min(60, 41 + Math.floor(elapsed / 1000));
  const [started] = useState(() =>
    new Date(Date.now() - 41000).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  );
  const stats =
    seconds >= 59
      ? ["€1.00", "66.8K"]
      : seconds >= 46
        ? ["€0.86", "57.7K"]
        : seconds >= 45
          ? ["€0.78", "49.8K"]
          : ["€0.76", "46.6K"];

  const [selected, set] = useState(3);
  return (
    <div className="ktv-run">
      <div>
        <span className="ktv-badge">
          <Pixel pattern={0b111100100} color="#4b9bff" />
        </span>
        <div>
          <b>迁移用户表</b>
          <br />
          开发助手 · Opus 5.5 · 开始于 {started}
        </div>
      </div>
      <div className="ktv-row">
        {["耗时", "费用", "Token"].map((n, i) => (
          <div key={n} className="ktv-card">
            {n}
            <br />
            <strong>
              {[seconds === 60 ? "1 分 00 秒" : seconds + " 秒", ...stats][i]}
            </strong>
          </div>
        ))}
      </div>
      <div className="ktv-times">
        <span>0 秒</span>
        <span>10 秒</span>
        <span>20 秒</span>
        <span>30 秒</span>
      </div>
      {tasks.map((t, i) => {
        const len = [
          3.2, 1.4, 3.2, 6.3, 0.9, 7.4, 5.2, 1.6, 1.6, 9.6, 2.9, 0.9, 3, 1,
        ][i];
        const kind = [0, 1, 1, 0, 1, 2, 1, 0, 3, 3, 0, 1, 1, 2][i];
        const nested = i === 6 || i === 7;
        return (
          <button
            data-nested={nested}
            type="button"
            key={t}
            aria-pressed={selected === i}
            onClick={() => set(i)}
          >
            <span className="ktv-badge" aria-hidden="true">
              <StepIcon kind={kind} nested={nested} />
            </span>
            {t}
            <span
              className="ktv-bar"
              style={{
                left:
                  227 +
                  8 *
                    [
                      0, 3.2, 4.6, 7.8, 14.1, 15, 15.6, 20.8, 22.4, 24, 34, 37,
                      38, 41,
                    ][i],
              }}
            >
              <i
                style={{
                  width: len * 8,
                  color:
                    i === 8
                      ? "#ff6959"
                      : ["#a855ff", "#56c2ff", "#aaa", "#56c2ff"][kind],
                }}
              />
              {i === 8 ? "失败" : len + " 秒"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
const tickets = [
  ["无法重置密码", "通过 Google 注册后又添加密码的用户无法重置密码。"],
  ["头像裁剪未生效", "编辑器中显示裁剪后的头像，保存时却上传了原图。"],
  ["将设置导出为 CSV", "管理员需要下载工作区设置的 CSV 文件，用于审计。"],
  [
    "登录凭证提前过期",
    "登录状态应保留 24 小时，实际仅持续 20 分钟，用户需要反复登录。",
  ],
  ["重置密码链接失效", "重置邮件已送达，但点击邮件中的链接会打开 404 页面。"],
  ["仪表盘加载缓慢", "数据分析仪表盘需要 6 到 8 秒才能加载完成。"],
];
const completed = [
  ["恢复邮件偏好设置", "重新登录后保留通知设置。"],
  ["修复重复邀请", "重新发送邀请时更新现有链接。"],
];
function Priority({ column }: { column: number }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="var(--ktv-edge)">
      <rect
        x="1"
        y="6"
        width="2"
        height="3"
        rx=".8"
        fill={column ? "#f7b400" : "#469cff"}
      />
      <rect
        x="4"
        y="4"
        width="2"
        height="5"
        rx=".8"
        fill={column ? "#f7b400" : undefined}
      />
      <rect x="7" y="2" width="2" height="7" rx=".8" />
    </svg>
  );
}
function Board() {
  const [filter, set] = useState(0);
  const [star, toggle] = useState(false);
  const [groups, arrange] = useState([
    [0, 1, 2],
    [3, 4, 5],
  ]);
  const [moving, drag] = useState<number | null>(null);
  function transfer(id: number, to: number, at?: number) {
    arrange((previous) =>
      previous.map((list, i) => {
        const next = list.filter((n) => n !== id);
        if (i === to) next.splice(at ?? next.length, 0, id);
        return next;
      }),
    );
    drag(null);
  }
  return (
    <div className="ktv-board">
      <div>
        收件箱　/　<b>概览</b>　
        <button
          type="button"
          aria-label="添加到收藏"
          aria-pressed={star}
          onClick={() => toggle(!star)}
        >
          <Star fill={star ? "#f6bd32" : "none"} />
        </button>
      </div>
      <div className="ktv-filters">
        {["全部任务", "未完成", "已完成"].map((n, i) => (
          <button
            key={n}
            type="button"
            aria-pressed={filter === i}
            onClick={() => set(i)}
          >
            {n}
            <span>{[11, 9, 2][i]}</span>
          </button>
        ))}
      </div>
      <div className="ktv-row">
        {["低", "中"].map((p, i) => (
          <div
            key={p}
            onDragOver={(e) => {
              if (moving !== null) e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (moving !== null) transfer(moving, i);
            }}
          >
            <div className="ktv-row">
              <Priority column={i} />
              {p}优先级<span>{filter === 2 ? 1 : groups[i].length}</span>
            </div>
            {(filter === 2 ? [6 + i] : groups[i]).map((id, j) => {
              const [title, desc] = id < 6 ? tickets[id] : completed[i];
              const status =
                id >= 6
                  ? "已完成"
                  : id === 3
                    ? "需要关注"
                    : id === 1 || id === 2
                      ? "进行中"
                      : "等待审核";
              return (
                <article
                  key={title}
                  className="ktv-card"
                  data-moving={moving === id}
                  draggable={id < 6}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (
                      id < 6 &&
                      e.altKey &&
                      (e.key === "ArrowLeft" || e.key === "ArrowRight")
                    ) {
                      e.preventDefault();
                      transfer(id, e.key === "ArrowLeft" ? 0 : 1);
                    }
                  }}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", title);
                    drag(id);
                  }}
                  onDragEnd={() => drag(null)}
                  onDrop={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    if (moving !== null) transfer(moving, i, j);
                  }}
                >
                  <b>
                    <Priority column={i} />
                    {title}
                  </b>
                  <div>{desc}</div>
                  <div className="ktv-row">
                    <span>
                      {id === 3 ? (
                        <AlertTriangle fill="#f6bd00" color="#f6bd00" />
                      ) : (
                        <i data-status={status} />
                      )}
                      {status}
                    </span>
                    <span>
                      <MessageCircle /> {[32, 8, 6, 32, 32, 14, 0, 0][id]}
                      <small>
                        <Paperclip /> {id === 1 ? 2 : 1}
                      </small>
                    </span>
                  </div>
                </article>
              );
            })}
            <div className="ktv-add">
              <Plus />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
