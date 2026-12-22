"use client";

import { WorkspaceLogo } from "@/components/ui/kalos-workspace-logo";
import * as React from "react";
import {
  PanelLeft,
  LayoutDashboard,
  SquarePen as RailSquarePen,
  Bug,
  Archive,
  SquareTerminal,
  Search,
  Folder,
  FolderOpen as RailFolderOpen,
  Layers,
  Inbox,
  Bell,
  User,
  MessageCircle as RailMessageCircle,
  Users,
  ListChecks,
  Brain,
  Sparkles,
  CalendarDays as RailCalendarDays,
  ClipboardList,
  ChartColumn,
  Shield,
  Settings,
  Bot,
  ChevronDown as RailChevronDown,
} from "lucide-react";

export const usageWorkspace = "kalosUI";
export const usageFolders = ["第三季度营销", "智能体评估", "品牌焕新"];
export const usageChats = [
  { id: "launch", title: "第三季度新品发布", pinned: true },
  { id: "copy", title: "亚麻衬衫广告文案", folder: usageFolders[0] },
  { id: "budget", title: "第三季度渠道预算", folder: usageFolders[0] },
];

export const usageActions = [
  { label: "新建对话", Glyph: RailSquarePen },
  { label: "文件夹", Glyph: Folder },
  { label: "集成", Glyph: LayoutDashboard },
];

export function Rail({ index }: { index: number }) {
  const menu =
    index === 3
      ? [
          RailMessageCircle,
          Inbox,
          Users,
          ListChecks,
          Brain,
          Sparkles,
          null,
          RailCalendarDays,
          ClipboardList,
          ChartColumn,
          Shield,
          Settings,
        ]
      : index === 4
        ? [Inbox, Bell, User, Layers, SquareTerminal, null, Inbox, Archive, Bug]
        : [
            ...usageActions.map(({ Glyph }) => Glyph),
            null,
            RailFolderOpen,
            Folder,
            Folder,
          ];
  const [open, expand] = React.useState(false);
  const [active, select] = React.useState([-1, 0, -1, 2, 3][index]);
  const [query, search] = React.useState("");
  const names =
    index === 3
      ? [
          "对话",
          "收件箱",
          "智能体",
          "任务",
          "记忆",
          "技能",
          "",
          "日历",
          "文件",
          "用量",
          "安全",
          "设置",
        ]
      : index === 4
        ? [
            "收件箱",
            "通知",
            "分配给我",
            "概览",
            "笔记",
            "",
            "待办",
            "归档",
            "问题",
          ]
        : [
            ...usageActions.map(({ label }) => label),
            "",
            ...usageFolders,
          ];
  return (
    <div
      className="ktv-rail"
      data-open={open}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          expand(false);
          search("");
          e.currentTarget.querySelector("button")?.focus();
        }
      }}
    >
      <button
        type="button"
        className="ktv-workspace"
        aria-label={open ? "收起侧栏" : "展开侧栏"}
        aria-expanded={open}
        onClick={() => {
          expand(!open);
          search("");
        }}
      >
        <WorkspaceLogo size={15} />
        <b>
          {usageWorkspace}
          <RailChevronDown aria-hidden="true" />
        </b>
        <PanelLeft className="ktv-panel-icon" />
      </button>
      <div className="ktv-search">
        {open ? (
          <Search />
        ) : (
          <button type="button" aria-label="搜索" onClick={() => expand(true)}>
            <Search />
          </button>
        )}
        <input
          aria-label="搜索菜单"
          disabled={!open}
          placeholder="搜索…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      {menu.map((Icon, i) =>
        Icon ? (
          (!open || names[i].toLowerCase().includes(query.toLowerCase())) && (
            <div key={i} className="ktv-slot">
              <button
                type="button"
                data-reveal="rail"
                aria-label={names[i]}
                aria-pressed={active === i}
                title={names[i]}
                onClick={() => select(i)}
              >
                <Icon />
                <span>{names[i]}</span>
              </button>
              {index < 3 && i === 4 && (
                <small aria-hidden={!open}>
                  {usageChats[1].title}
                  <br />
                  {usageChats[2].title}
                </small>
              )}
            </div>
          )
        ) : (
          <div key={i} className="ktv-group ktv-divider" aria-hidden={!open}>
            {index < 3 ? (
              <>
                <small>置顶</small>{usageChats[0].title}<small>文件夹</small>
              </>
            ) : (
              "工作区"
            )}
          </div>
        ),
      )}
      {index < 3 && (
        <div className="ktv-group" aria-hidden={!open}>
          <small>对话</small>暂无对话
        </div>
      )}
    </div>
  );
}
export function Pixel({
  color,
  pattern = 0b111010101,
}: {
  color: string;
  pattern?: number;
}) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill={color}
      aria-hidden="true"
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={1 + (i % 3) * 4}
          y={1 + Math.floor(i / 3) * 4}
          width="2.5"
          height="2.5"
          rx=".45"
          opacity={pattern & (256 >> i) ? 1 : 0.18}
        />
      ))}
    </svg>
  );
}
export function Brand({ open = false }: { open?: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill={open ? "var(--ktv-ink)" : "#da7953"}
    >
      <path d={open ? openai : claude} />
    </svg>
  );
}

const weeks = [
  2.5, 2.55, 2.62, 2.7, 2.8, 2.87, 2.95, 3.04, 3.18, 3.48, 3.86, 4.1, 4.4, 5.2,
  6.1, 7.4, 7.96, 8.3, 8.52, 8.95, 9, 9.42, 9.44, 9.7, 9.65, 9.8,
];
export function Forecast({ responsive = false }: { responsive?: boolean }) {
  const plot = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null);
  const { width, height } = size ?? { width: 346, height: 180 };
  React.useLayoutEffect(() => {
    if (!responsive || !plot.current) return;
    const element = plot.current;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (width && height) {
        setSize(previous => previous?.width === width && previous.height === height ? previous : { width, height });
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [responsive]);
  const [year, setYear] = React.useState(false);
  const [pos, move] = React.useState<number | null>(null);
  const id = React.useId();
  const values = year
    ? [...Array.from({ length: 26 }, (_, i) => 0.4 + i * 0.08), ...weeks]
    : weeks;
  const past = values.length - 11;
  const x = (i: number) => (width * i) / (values.length - 1);
  const y = (i: number) => height - (values[i] * height) / 14;
  const line = values.map((_, i) => x(i) + "," + y(i));
  const months = Array.from({ length: 12 }, (_, i) => i + 1 + "月").slice(
    year ? 0 : 6,
  );
  return (
    <div className="ktv-card ktv-forecast" data-reveal="rise">
      <div className="ktv-row">
        <strong>2026 年智能体 Token 用量预测</strong>
        <div>
          {[false, true].map((v) => (
            <button
              type="button"
              key={String(v)}
              aria-pressed={v === year}
              onClick={() => {
                setYear(v);
                move(null);
              }}
            >
              {v ? 12 : 6} 个月
            </button>
          ))}
        </div>
      </div>
      <div
        ref={plot}
        className="ktv-plot"
        data-sized={!responsive || size ? "true" : undefined}
        style={responsive && !size ? { visibility: "hidden" } : undefined}
        role="group"
        aria-label="每周用量，左右键查看"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            move(
              Math.max(
                0,
                Math.min(
                  values.length - 1,
                  (pos ?? past) + (e.key === "ArrowLeft" ? -1 : 1),
                ),
              ),
            );
          }
        }}
        onFocus={() => move(past)}
        onBlur={() => move(null)}
        onPointerLeave={() => move(null)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          move(
            Math.round(
              Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) *
                (values.length - 1),
            ),
          );
        }}
      >
        <svg width={width} height={height} overflow="visible" key={String(year)}>
          <defs>
            <linearGradient id={id + "-fade"} x1="0%" x2="100%">
              <stop stopColor="white" stopOpacity=".28" />
              <stop offset=".58" stopColor="white" />
            </linearGradient>
            <mask id={id + "-mask"}>
              <rect width={width} height={height} fill={"url(#" + id + "-fade)"} />
            </mask>
            <pattern
              id={id}
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-45)"
            >
              <rect width="4" height="6" fill="#8162ff" opacity=".12" />
            </pattern>
          </defs>
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={"translate(0 " + (height - (i * height) / 7) + ")"}>
              <path d={"M0 0H" + width} stroke="var(--ktv-line)" />
              <text x="-7" y="3" textAnchor="end">
                {i ? i * 2 + "M" : 0}
              </text>
            </g>
          ))}
          {months.map((m, i) => (
            <text key={m} x={(i * width) / months.length} y={height + 14}>
              {m}
            </text>
          ))}
          <g className="ktv-trace">
            <polygon
              points={
                "0," + height + " " +
                line.slice(0, past + 1).join(" ") +
                " " +
                x(past) +
                "," + height
              }
              fill={"url(#" + id + ")"}
              mask={"url(#" + id + "-mask)"}
            />
            {[2.9, 1.6].map((n, k) => (
              <polygon
                key={n}
                fill={k ? "#8e63ff" : "#ec559a"}
                opacity=".1"
                points={[-1, 1]
                  .flatMap((sign) =>
                    values.slice(past).map((_, j) => {
                      const i = past + (sign === 1 ? 10 - j : j);
                      return x(i) + "," + (y(i) + sign * (i - past) * n);
                    }),
                  )
                  .join(" ")}
              />
            ))}
            <polyline
              points={line.slice(0, past + 1).join(" ")}
              fill="none"
              stroke="var(--ktv-curve)"
              opacity=".95"
              mask={"url(#" + id + "-mask)"}
            />
            <polyline
              points={line.slice(past - 4, past + 1).join(" ")}
              fill="none"
              stroke="var(--ktv-accent)"
              strokeWidth="1.4"
            />
            <polyline
              points={line.slice(past).join(" ")}
              fill="none"
              stroke="#8660ff"
              strokeDasharray="3 2"
            />
            {[past - 9, past - 4, past].map((i) => (
              <path
                key={i}
                d={"M" + x(i) + " -5v" + (height + 5)}
                stroke="#8d70ff"
                opacity=".27"
              />
            ))}
            {[past - 3, past - 2, past - 1, past].map((i) => (
              <circle
                key={i}
                cx={x(i)}
                cy={y(i)}
                r={i === past ? 3 : 1.8}
                stroke={i === past ? "white" : "var(--ktv-accent)"}
                fill={i === past ? "var(--ktv-accent)" : "var(--ktv-card)"}
              />
            ))}
          </g>
        </svg>
        {[past - 9, past - 4, past].map((i, k) => (
          <span className="ktv-marker" key={i} style={{ left: x(i) }}>
            {k === 2 ? (
              "▽"
            ) : (
              <>
                <Brand open={k === 1} />
                <span className="ktv-event">
                  <strong>{k === 0 ? "接入 Claude" : "接入 Codex"}</strong>
                  <br />
                  {k === 0 ? "8月17日当周" : "9月21日当周"}
                  <br />
                  <b>{k === 0 ? "+151%" : "+80%"}</b> 增幅
                </span>
              </>
            )}
          </span>
        ))}
        {pos !== null && values[pos] != null && (
          <div className="ktv-guide" style={{ left: x(pos) }}>
            <i style={{ top: y(pos) }} />
            <span
              role="status"
              style={{
                top: y(pos),
                left: pos > values.length * 0.72 ? -92 : 8,
              }}
            >
              {new Date(
                Date.UTC(2026, 9, 19 + (pos - past) * 7),
              ).toLocaleDateString("zh-CN", {
                month: "short",
                day: "numeric",
                timeZone: "UTC",
              })}
              <br />
              <b>{values[pos].toFixed(1)}M</b> Token
            </span>
          </div>
        )}
      </div>
      <div className="ktv-stats">
        <div>本周用量<div><b>{values[past]}M</b> Token</div></div>
        {responsive && (
          <div>日均用量<div><b>{(values[past] / 7).toFixed(2)}M</b> Token</div></div>
        )}
        <div>预计年底用量<div><b>{values.at(-1)}M</b> Token <em>+32%</em></div></div>
        <div>接入 Codex 后<div><b>+80%</b></div></div>
      </div>
    </div>
  );
}
export function useElapsed(limit: number, interval: number, running = true) {
  const [elapsed, set] = React.useState(0);
  React.useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const timer = setInterval(() => {
      const t = performance.now() - start;
      set(Math.min(t, limit));
      if (t >= limit) clearInterval(timer);
    }, interval);
    return () => clearInterval(timer);
  }, [limit, interval, running]);
  return elapsed;
}
export function UsageHeading() {
  return (
    <div className="ktv-heading">
      <b role="heading" aria-level={1} data-reveal="title">模型用量</b>
      <span data-reveal="title">Token · 今年</span>
    </div>
  );
}

export function Usage() {
  return (
    <>
      <UsageHeading />
      <div className="ktv-dash">
        <Forecast />
        <div className="ktv-card ktv-agents" data-reveal="rise">
          <strong>智能体</strong>　本周 · 8 个智能体
          <div>智能体</div>
          {[
            "调研助手",
            "客服助手",
            "代码审查",
            "广告文案",
            "评估任务",
            "邮件分类",
            "迭代规划",
            "会议纪要",
          ].map((n, i) => (
            <div key={n}>
              <Pixel
                pattern={[469, 511, 464, 365, 457, 309, 401, 490][i]}
                color={
                  i === 2
                    ? "var(--ktv-muted)"
                    : "hsl(" +
                      [215, 270, 0, 331, 150, 32, 190, 240][i] +
                      " 90% 60%)"
                }
              />
              {n}
            </div>
          ))}
        </div>
        <TokenFlow />
      </div>
    </>
  );
}
function FlowToggle({
  money,
  change,
}: {
  money: boolean;
  change: (v: boolean) => void;
}) {
  return (
    <div>
      {["Token", "$"].map((label, i) => (
        <button
          type="button"
          key={label}
          aria-pressed={money === !!i}
          onClick={() => change(!!i)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
function TokenFlow() {
  const [money, setMoney] = React.useState(false);
  const flow = React.useRef<HTMLDivElement>(null);
  const [started, start] = React.useState(false);
  React.useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      start(true);
      observer.disconnect();
    });
    observer.observe(flow.current!);
    return () => observer.disconnect();
  }, []);
  const t = useElapsed(11200, 125, started) / 11200;
  const count = Math.round(293 * (1 - (1 - t) ** 1.21));
  const cost = "$" + (count * 0.0046).toFixed(2);
  return (
    <div ref={flow} className="ktv-card ktv-flow" data-reveal="rise">
      <div className="ktv-row">
        <b>
          <Pixel pattern={0b010111101} color="#388aff" />
          　解答退款问题
        </b>
        <FlowToggle money={money} change={setMoney} />
      </div>
      <strong>{money ? cost : count + "K"}</strong> {money ? "" : "Token"}　|　
      {money ? count + "K Token" : cost}　
      <em>上次运行 {money ? "$1.75" : "381K"}</em>
      <div className="ktv-network">
        <svg width="335" height="110">
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={
                "M40 " +
                (24 + i * 36) +
                " C94 " +
                (24 + i * 36) +
                " 90 76 140 76"
              }
              stroke={["#b487ff", "#f89397", "#43dcff"][i]}
              fill="none"
            />
          ))}
        </svg>
        <span>
          <Bot color="#914bff" />
          <br />
          14.0K
        </span>
        <span>
          <Brand open />
          <br />
          6.0K
        </span>
        <span>
          <Brand />
          　Claude So…
          <br />
          　　 55K
        </span>
      </div>
    </div>
  );
}
/*
OpenAI icon from Lobe Icons.

MIT License

Copyright (c) 2023 LobeHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const openai =
  "M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z";

const claude =
  "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z";
