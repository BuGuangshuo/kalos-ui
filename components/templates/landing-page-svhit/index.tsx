"use client";

import {
  ArrowUp,
  ArrowDownRight,
  ArrowUpRight,
  ArrowRight,
  Globe,
  House,
  Search,
  X,
  Sparkles,
  AudioLines,
  ScanEye,
  ChartNoAxesColumn,
  Cpu,
  Bot,
  Workflow,
  CodeXml,
  Mail,
  MapPin,
  Phone,
  MessageCircle,
  TriangleAlert,
  LayoutGrid,
  CircleCheck,
} from "lucide-react";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { products, layers, collection, sectors, jobs, departments, duties, news, categories } from "./data";
import "./media.css";
import "./screen.css";

const nav = ["首页", "产品矩阵", "解决方案", "技术架构", "新闻中心", "公司介绍", "联系我们"];
const menu = [0, 1, 2, 3, 5, 4, 6];
const num = (i: number) => String(i + 1).padStart(2, "0");
const art = (name: string) => ({ backgroundImage: "var(--sv-" + name + ")" });
const pageTitle = [
  "让工厂拥有可决策，可执行的 AI 中枢",
  "五大产品，构成工厂智能闭环",
  "工业智能体的协同决策中枢",
  "工业级架构，让AI真正落地",
  "新闻中心",
  "深耕AI+制造的产业技术公司",
  "赋能工业大脑，重塑生产效率",
];
const intro = [
  "中程制造以工厂蜂巢、工厂慧采、工厂智脑、工厂智眸与工厂智宣，连接生产现场与经营管理，让 AI 参与每一次分析、决策与执行。",
  "从营销获客到生产运营，从经营决策到现场感知，中程制造围绕制造业构建完整的 AI 产品矩阵。",
  "聚焦制造企业最常见的效率、质量、设备、库存与经营问题，以产品矩阵组合方式进入真实工厂。",
  "中程制造提供覆盖制造全链路的一体化 AI 解决方案，深入营销、生产、运营与决策等核心场景，让智能在每一个环节扎实落地，转化为可衡量的业务价值。",
  "洞察工业AI前沿，见证工厂智能化变革",
  "总部位于重庆，致力于用人工智能技术赋能传统制造业，打造智能制造新基建，让中小制造企业以更低门槛获得比肩头部制造企业的智能化能力。",
  "通过深度学习与机器视觉，为您提供全栈式工业级AI部署方案",
];
type Open = (title: string, body?: ReactNode) => void;
type Actions = { go: (id: number, anchor?: string) => void; open: Open };
function Action({ children = "了解详情", click }: { children?: ReactNode; click: () => void }) {
  return (
    <button className="sv-action" onClick={click}>
      {children}
      <ArrowRight />
    </button>
  );
}
// Inline the Kalos mark so the installed template is independent of the site's public assets.
function BrandMark() {
  return (
    <svg className="sv-mark" aria-hidden viewBox="66.5 59 140 140" fill="currentColor">
      <path d="M123.72 66.72 A18.04 18.04 0 0 1 149.23 92.23 L118.85 122.61 A9 9 0 0 0 118.85 135.34 L130.45 146.94 H87.02 A18.04 18.04 0 0 1 74.26 116.14 Z" />
      <path d="M149.14 191.14 A18 18 0 0 1 123.68 165.68 L154.25 135.11 A9 9 0 0 0 154.25 122.38 L142.84 110.97 H185.56 A18 18 0 0 1 198.29 141.70 Z" />
    </svg>
  );
}

function Meta({ n = 1 }) {
  return (
    <div className="sv-meta">
      <span>SECTION {num(n - 1)}</span>PRODUCT ECOSYSTEM
    </div>
  );
}
function Heading({
  n,
  title,
  en = "Ability",
  sub,
}: {
  n: number;
  title: ReactNode;
  en?: string;
  sub?: string;
}) {
  return (
    <div className="sv-head">
      <Meta n={n} />
      <div className="sv-water">{en}</div>
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}
function Connect({ compact = false }) {
  return (
    <section className={compact ? "sv-connect compact" : "sv-connect"}>
      {!compact && (
        <>
          <div className="sv-edge">PRODUCT ECOSYSTEM</div>
          <div className="sv-water">Confidence</div>
          <Meta />
          <div className="sv-flow" />
        </>
      )}
      <h2>接入现有系统，协同现有流程</h2>
      <p>
        支持与 IoT、MES、ERP、WMS、QMS、EAM、CRM、PLM 等系统无缝集成，
        <br />
        无需依赖 API 接口，
        <br />
        可通过 FactoryClaw，
        <br />
        实现对工厂系统的数据采集、统计与流转。
        <br />
        重点面向汽车零部件生产、注塑成型、新能源电芯生产、产品组装等智能制造场景。
      </p>
      {compact && (
        <div className="sv-rings">
          {[0, 1, 2, 3].map((i) => (
            <i key={i} style={{ opacity: (i + 1) / 4 }} />
          ))}
        </div>
      )}
    </section>
  );
}
function Capability({ full = false, go, open }: Actions & { full?: boolean }) {
  return (
    <>
      <section className={full ? "sv-cap full" : "sv-cap"}>
        <Heading
          n={full ? 1 : 2}
          title="打通制造企业从增长到执行的五层能力"
          en="Capability"
          sub="围绕工厂营销、AI应用、经营决策与现场感知，形成可落地、可协同、可闭环的产品矩阵。"
        />
        <div className="sv-track">
          {products.map(([name, en, img, desc], i) => (
            <button
              key={name}
              onClick={() =>
                open(
                  name,
                  <>
                    <h3>{en}</h3>
                    <p>{desc}</p>
                    <Action click={() => go(i === 0 ? 1 : 3, i === 0 ? "functions" : "architecture")}>
                      查看{i === 0 ? "核心职能" : "技术架构"}
                    </Action>
                  </>,
                )
              }
            >
              <div style={art(img)} className="sv-card-art" />
              <div className="sv-caption">
                <h3>{name}</h3>
                {full ? (
                  <p>{desc}</p>
                ) : (
                  <>
                    <small>Capability {num(i)}</small>
                    <span>{en}</span>
                  </>
                )}
              </div>
            </button>
          ))}
        </div>
        {!full && <Action click={() => go(1)} />}
      </section>
      {full && (
        <>
          <Connect compact />
          <section id="functions">
            <Heading
              n={2}
              title="工厂蜂巢覆盖的11类核心职能"
              en="Functions"
              sub="围绕生产运营与管理支持两大域，把业务知识、数据连接、决策逻辑与执行流程统一到一个协同平台。"
            />
            <div className="sv-dept">
              {departments.map((d, i) => (
                <article key={d}>
                  <h3>{d}</h3>
                  <p>{duties[i]}</p>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
function Orbit({ reverse = false }: { reverse?: boolean }) {
  return (
    <svg className="sv-orbit" viewBox="0 0 240 160" aria-hidden>
      {Array.from({ length: 7 }, (_, i) => (
        <circle
          key={i}
          cx={110 + i * 6}
          cy={95}
          r={79 - i * 6}
          opacity={1 - i * 0.12}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <animate
            attributeName="cx"
            values={reverse ? "80;160;80" : "160;80;160"}
            dur="3.6s"
            begin={-i * 0.19 + "s"}
            repeatCount="indefinite"
          />
          <animate
            attributeName="cy"
            values="110;70;110"
            dur="3.6s"
            begin={-i * 0.19 - 0.9 + "s"}
            repeatCount="indefinite"
          />
        </circle>
      ))}
      <circle r="5" fill="#146aff">
        <animateMotion
          dur="3.6s"
          repeatCount="indefinite"
          path="M40 95a80 45 0 1 0 160 0a80 45 0 1 0 -160 0"
        />
      </circle>
    </svg>
  );
}
const agents = [
  [
    "工厂指挥官",
    "Factory Commander",
    "战术层 / 执行层",
    "实时监控生产进度、质量异常和设备状态，协调多部门任务，在授权范围内调整计划并跟踪执行。",
  ],
  [
    "工厂操盘手",
    "Factory Think Tank",
    "战略层 / 规划层",
    "分析经营数据与订单趋势，模拟产能、成本与交付周期的变化，为投资和资源配置提供依据。",
  ],
];
function Decisions({ go }: Pick<Actions, "go">) {
  return (
    <>
      <section id="decisions">
        <Heading
          n={3}
          title="双Agent架构，分层决策"
          en="Decisions"
          sub="连接经营决策与车间执行，让生产计划随现场变化及时调整。"
        />
        <div className="sv-decisions">
          <h3>
            厂长/董事长<small>最终决策权</small>
          </h3>
          {agents.map(([name, , role, desc], i) => (
            <button key={name} onClick={() => go(0, "agent-" + i)}>
              <Orbit reverse={!!i} />
              <div>
                <h3>{name}</h3>
                <small>{role}</small>
                <p>{desc}</p>
              </div>
              <ArrowUpRight />
            </button>
          ))}
        </div>
      </section>
      <section>
        <Heading
          n={4}
          title="四类视觉能力，覆盖关键现场"
          en="Capabilities"
          sub="从设备运行、操作规范到质量检测，持续记录现场状态。"
        />
        <div className="sv-track sv-monitor">
          {["工厂AI监控", "SOP流程AI监控", "AI缺陷检测", "AI无人化线边仓"].map((t, i) => (
            <button key={t} onClick={() => go(0, "vision")}>
              <div className="sv-card-art" style={art(["arm", "grip", "parts", "control"][i])} />
              <div className="sv-caption">
                <h3>{t}</h3>
                <small>Capability {num(i)}</small>
                <span>
                  {
                    [
                      "AI-Powered Factory Monitoring",
                      "AI Monitoring of SOP Execution",
                      "AI Defect Detection",
                      "Automated Inventory",
                    ][i]
                  }
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
      <section className="sv-modules">
        <h2>模块化启动，渐进式扩展</h2>
        <p>从营销、排产、质量、设备、工艺、仓储或经营分析切入，逐步构建完整的制造 AI 体系。</p>
        <div>
          {[...products.map((p) => p[0]), "排产", "质检", "设备", "工艺", "仓储", "决策"].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </section>
    </>
  );
}
function Brain({ go }: Pick<Actions, "go">) {
  return (
    <section className="sv-brain">
      <Heading
        n={5}
        title="工厂智脑，从车间实时指挥到经营战略规划"
        en="Factory Brain"
        sub="双 Agent 共享工厂数据，分别处理生产执行和经营决策。"
      />
      {agents.map(([name, en, , desc], i) => (
        <article id={"agent-" + i} key={name}>
          <h3>
            {name}
            <span>{en}</span>
          </h3>
          <div style={art(i ? "think" : "commander")} />
          <p>
            {desc}
            <br />
            {i
              ? "结合客户结构、订单毛利与资金周转，评估产品组合和产能投入，跟踪经营目标的完成情况。"
              : "当订单或物料发生变化时，核对工位负荷、设备可用时间和交付节点，向各班组同步调整后的任务。"}
          </p>
          {!!i && <Action click={() => go(1, "decisions")} />}
        </article>
      ))}
    </section>
  );
}
function About() {
  const [year, setYear] = useState(1);
  const partners = [
    [
      ["semir", "Semir"],
      ["tencent", "Tencent"],
      ["microsoft", "Microsoft"],
      ["huawei", "HUAWEI"],
      ["chinaz", "ChinaZ.com"],
      ["oppo", "oppo"],
    ],
    [
      ["taobao", "淘宝网"],
      ["unicom", "中国联通"],
      ["vcg", "VCG 视觉中国"],
      ["alibaba", "Alibaba Cloud"],
      ["dataphant", "DATAPHANT"],
    ],
    [
      ["vivo", "vivo"],
      ["samsung", "SAMSUNG"],
      ["sony", "SONY"],
      ["tencent", "Tencent"],
      ["taobao", "淘宝网"],
      ["terkki", "TERKKI"],
    ],
  ];
  return (
    <>
      <section className="sv-mission">
        <h3>
          使命
          <br />
          让工厂拥有智能中枢
        </h3>
        <div>
          我们在做什么
          <p>
            构建覆盖制造企业全链路的五大 AI 产品矩阵，形成从营销推广、生产运营到智能决策、视觉监控的完整闭环。
          </p>
        </div>
      </section>
      <section>
        <Heading n={3} title="为什么值得信任" />
        <div className="sv-pair">
          <article>
            <CodeXml />
            <h3>技术领先</h3>
            <p>基于 MCP 与多智能体协作平台，将工艺知识应用到生产现场。</p>
            <div className="sv-checklist">
              <Cpu />
              {duties.slice(0, 4).map((t) => (
                <div key={t}>
                  <CircleCheck />
                  {t.split("、")[0]}
                </div>
              ))}
            </div>
          </article>
          <article>
            <ArrowUpRight />
            <h3>行业深耕</h3>
            <p>团队拥有制造业运营、AI 架构、视觉算法与产品设计经验。</p>
            <div className="sv-badges">
              {["制造业运营", "AI 架构", "视觉算法", "产品设计", "工艺管理"].map((t) => (
                <span key={t}>
                  <Sparkles />
                  {t}
                </span>
              ))}
            </div>
          </article>
        </div>
      </section>
      <section>
        <Heading n={3} title="复合型团队能力结构" />
        <div className="sv-trio team">
          <article>
            <h3>AI研究与算法</h3>
            <p>院士、人工智能研究院、企业级 AI 架构与算法能力</p>
            <svg viewBox="0 0 200 110">
              <defs>
                <linearGradient id="sv-fade" x2="0" y2="1">
                  <stop stopColor="#155aff" stopOpacity="0" />
                  <stop offset="1" stopColor="#155aff" stopOpacity=".5" />
                </linearGradient>
              </defs>
              {[20, 95, 160].map((x) => (
                <rect key={x} x={x} width="34" height="108" fill="url(#sv-fade)" />
              ))}
              <path
                pathLength="1"
                d="M0 50 C30 50 10 70 50 70 S80 95 95 72 S106 30 130 40 S160 70 200 12"
                fill="none"
                stroke="#4087ff"
                strokeWidth="3"
              />
            </svg>
          </article>
          <article>
            <h3>制造运营与精益管理</h3>
            <p>来自大型制造与智能制造场景的一线运营与管理经验</p>
            <div className="sv-bars">
              {Array.from({ length: 36 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    height: 20 + Math.abs(65 * Math.cos(i * 0.32) * Math.sin(i * 1.3)) + "%",
                    animationDelay: i * 38 + "ms",
                  }}
                />
              ))}
            </div>
          </article>
          <article>
            <h3>视觉与内容能力</h3>
            <p>覆盖 AI 视觉、数字内容、产品设计年度应用落地</p>
            <div className="sv-nodes">
              {[ChartNoAxesColumn, LayoutGrid, Bot, Workflow, ScanEye, Cpu].map((Icon, i) => (
                <Icon key={i} />
              ))}
            </div>
          </article>
        </div>
      </section>
      <section className="sv-business">
        <Heading n={3} title="清晰的商业模式" />
        <div className="sv-trio">
          {[
            ["订阅制", "年度订阅，形成持续收入"],
            ["效果对赌", "约定KPI，达标付费"],
            ["增值服务", "实施部署、培训认证、定制开发"],
          ].map(([title, desc], i) => (
            <article key={title}>
              {i > 0 && <b>{num(i)}</b>}
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>
      <section>
        <Heading n={4} title="资质与荣誉" en="" />
        <div className="sv-awards">
          {[
            "Certificate of Appreciation",
            "Certificate · Name Surname",
            "Certificate · Estephanie Ander",
            "Certificate of Achievement",
          ].map((t, i) => (
            <div key={t} role="img" aria-label={"示例证书 " + t} style={art("award" + (i + 1))} />
          ))}
        </div>
      </section>
      <section className="sv-partners">
        <Heading n={3} title="合作与生态" en="" />
        <div className="sv-brand-wall">
          {partners.map((row, i) => (
            <div className="sv-brand-row" key={i}>
              {[0, 1, 2, 3].map((copy) => (
                <div key={copy} aria-hidden={copy !== 0}>
                  {row.map(([id, name]) => (
                    <span key={id} role="img" aria-label={name} style={art(id)} />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
      <section className="sv-history">
        <Heading n={3} title="发展历程" en="" />
        <div>
          {[
            "团队正式成立",
            "组建研发团队",
            "进入制造领域",
            "开展产线试点",
            "布局视觉检测",
            "推出智能排产",
          ].map((t, i) => (
            <button key={t} aria-pressed={year === i} onClick={() => setYear(i)}>
              {2012 + i}
              <span>
                {t}
                <br />
                {
                  [
                    "制造业数字化",
                    "工业数据平台",
                    "工厂现场调研",
                    "设备数据采集",
                    "零件质量追溯",
                    "订单与产能协同",
                  ][i]
                }
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

// The paths follow the crystal facets in the square artwork's 640-unit coordinate space.
function Crystal() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const stone = new Path2D(
      "M93 221 L97 162 115 119 217 58 338 110 423 194 476 292 498 387 426 510 348 601 316 579 209 454 Z",
    );
    const facets = new Path2D(
      "M97 162 L219 134 217 58 M219 134 L415 224 423 194 M93 221 L147 286 260 308 415 224 476 292 M147 286 L210 453 222 344 260 308 M222 344 L245 331 410 365 436 263 498 387 M410 365 L465 340 387 503 348 601",
    );
    // Cache the inclined matrix with varied point intensity instead of redrawing each dot every frame.
    const texture = document.createElement("canvas");
    texture.width = texture.height = 1280;
    const dots = texture.getContext("2d")!;
    dots.scale(2, 2);
    dots.clip(stone);
    dots.fillStyle = "rgba(2,5,16,.87)";
    dots.fillRect(0, 0, 640, 640);
    const colors = dots.createLinearGradient(0, 66, 0, 510);
    colors.addColorStop(0, "#c6fbff");
    colors.addColorStop(0.22, "#5abfee");
    colors.addColorStop(0.54, "#3261d6");
    colors.addColorStop(1, "#040814");
    dots.fillStyle = colors;
    for (let i = 0; i < 130; i++) {
      for (let j = 0; j < 124; j++) {
        const x = 95 + i * 4.4 - j * 1.14;
        const y = i * 1.22 + j * 4.4 - 35;
        if (x < 89 || x > 500 || y < 55 || y > 560) continue;
        const radius = 0.64 + Math.random() * 1.05;
        dots.globalAlpha = 0.22 + Math.random() * 0.78;
        dots.beginPath();
        dots.arc(x, y, radius, 0, 2 * Math.PI);
        dots.fill();
      }
    }
    const motes = Array.from({ length: 160 }, () => ({
      x: Math.random() * 720 - 40,
      y: Math.random() * 480 + 24,
      phase: Math.random() * Math.PI * 2,
      size: 0.45 + Math.random() * 1.25,
    }));
    const path = canvas.parentElement!.querySelector("path")!;
    const length = path.getTotalLength();
    let frame = 0,
      started = 0;
    const draw = (now: number) => {
      const t = ((now - started) / 1000) % 5.6;
      const scale = canvas.width / 640;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, 640, 640);
      // A single rising front resolves the points into glass. Fade back to the matrix at loop end.
      const front = 720 - (t - 0.82) * 890;
      if (front > 0 || t > 5.05) {
        ctx.save();
        if (t > 5.05) ctx.globalAlpha = (t - 5.05) / 0.55;
        else {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(640, 0);
          ctx.lineTo(640, front - 220);
          ctx.lineTo(0, front);
          ctx.clip();
        }
        ctx.drawImage(texture, 0, 0, 640, 640);
        ctx.restore();
      }
      ctx.save();
      ctx.clip(stone);
      ctx.globalCompositeOperation = "lighter";
      if (front > 0 && front < 730) {
        const beam = ctx.createLinearGradient(0, front - 108, 66, front + 85);
        for (const [p, c] of [
          [0, "#0066ff00"],
          [0.37, "#12cfff50"],
          [0.48, "#2cecffaa"],
          [0.5, "#dcffff"],
          [0.52, "#18edff99"],
          [1, "#1d6dff00"],
        ] as const)
          beam.addColorStop(p, c);
        ctx.fillStyle = beam;
        ctx.fillRect(0, 0, 640, 640);
        ctx.strokeStyle = beam;
        ctx.lineWidth = 2;
        ctx.stroke(facets);
      }
      if (t > 2 && t < 3.35) {
        const x = (t - 2) * 630 - 140;
        const glint = ctx.createLinearGradient(x, 360, x + 209, 436);
        glint.addColorStop(0, "#65ddff00");
        glint.addColorStop(0.48, "#94faff64");
        glint.addColorStop(0.56, "#caffff85");
        glint.addColorStop(1, "#7abaff00");
        ctx.fillStyle = glint;
        ctx.fillRect(0, 0, 640, 640);
        ctx.strokeStyle = glint;
        ctx.lineWidth = 4;
        ctx.stroke(facets);
      }
      ctx.restore();
      if (t < 2.1) {
        ctx.save();
        ctx.fillStyle = "#c5eaff";
        ctx.shadowColor = "#368aff";
        ctx.shadowBlur = 9 * scale;
        for (const m of motes) {
          const x = m.x + Math.sin(m.phase + t * 2) * 16,
            y = m.y - t * 30;
          ctx.globalAlpha = Math.sin((t * Math.PI) / 2.1) ** 2 * (0.55 + 0.45 * Math.sin(m.phase + 6 * t));
          if (ctx.isPointInPath(stone, x * scale, y * scale)) ctx.globalAlpha *= 0.25;
          ctx.beginPath();
          ctx.arc(x, y, m.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      // The hidden part of the orbit passes behind the crystal.
      const progress = (t - 0.82) / 3.3;
      if (progress >= 0 && progress <= 1) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, progress * 7, (1 - progress) * 5);
        const head = path.getPointAtLength(progress * length);
        const halo = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 34);
        halo.addColorStop(0, "#65dfffaa");
        halo.addColorStop(1, "#007cff00");
        ctx.fillStyle = halo;
        ctx.fillRect(head.x - 34, head.y - 34, 68, 68);
        ctx.lineCap = "round";
        for (let i = 24; i >= 0; i--) {
          const point = path.getPointAtLength(Math.max(0, progress * length - i * 1.7));
          ctx.strokeStyle = "rgba(204,248,255," + (1 - i / 25) + ")";
          ctx.lineWidth = 1 + 2 * (1 - i / 25);
          ctx.beginPath();
          ctx.moveTo(point.x, point.y);
          ctx.lineTo(point.x + 1, point.y);
          ctx.stroke();
        }
        ctx.restore();
      }
      frame = requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(() => {
      canvas.width = canvas.height = Math.min(1600, Math.round(canvas.clientWidth * window.devicePixelRatio));
    });
    resize.observe(canvas);
    const observer = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        if (entry.intersectionRatio >= 0.18) {
          started = performance.now();
          frame = requestAnimationFrame(draw);
        }
      },
      { threshold: 0.18 },
    );
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="sv-crystal" aria-hidden>
      <canvas ref={ref} />
      <svg viewBox="0 0 640 640" width="0" height="0">
        <path d="M163 366 C59 482 96 533 239 486 C392 432 572 282 569 217 C566 172 510 169 423 195" />
      </svg>
    </div>
  );
}

// Each symbol deforms while its column is hovered, then eases back to a still circle.
function VisionSymbol({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const column = canvas.parentElement!;
    const context = canvas.getContext("2d");
    if (!context) return;
    const count = [24, 48, 24, 3][index];
    let frame = 0,
      level = 0,
      phase = 0,
      previous = 0,
      active = false;
    function paint(now: number) {
      const ctx = context!;
      const elapsed = Math.min(50, now - previous);
      previous = now;
      level = Math.max(0, Math.min(1, level + ((active ? 1 : -1) * elapsed) / 370));
      const amount = level * level * (3 - 2 * level);
      phase += elapsed * 0.0036 * amount;
      ctx.setTransform(3, 0, 0, 3, 180, 180);
      ctx.clearRect(-60, -60, 120, 120);
      ctx.rotate(phase * amount);
      ctx.lineWidth = [1, 1.55, 3.35, 6.6][index];
      for (let j = 0; j < count; j++) {
        const angle = (2 * Math.PI * j) / count;
        ctx.beginPath();
        if (index === 0) {
          const r = 42 + amount * (5 + 5 * Math.cos(4 * angle));
          ctx.fillStyle = "black";
          ctx.arc(r * Math.cos(angle), r * Math.sin(angle), 2.9 + amount * 0.55, 0, 2 * Math.PI);
          if (j % 4 === 0) {
            ctx.fillStyle = "rgb(" + [22 * amount, 78 * amount, 182 * amount].join(" ") + ")";
          }
          ctx.fill();
        } else if (index === 3) {
          const radius = 13 + j * 14.5 + amount * (2 + 3 * j + 2 * Math.sin(phase * 3 - j));
          ctx.strokeStyle =
            j === 1 ? "rgb(" + [20 * amount, 82 * amount, 230 * amount].join(" ") + ")" : "black";
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const petals = Math.cos(3 * angle);
          const inner = index === 1 ? 16 + amount * (13 * petals - 4) : 0;
          const outer =
            index === 1 ? 44 + amount * (5 + 5 * petals) : 44 + amount * (5 + 4 * Math.cos(4 * angle));
          const offset = index === 2 ? amount * 0.052 : 0;
          ctx.moveTo(
            inner * Math.cos(angle) - outer * Math.sin(angle) * offset,
            inner * Math.sin(angle) + outer * Math.cos(angle) * offset,
          );
          ctx.lineTo(outer * Math.cos(angle), outer * Math.sin(angle));
          ctx.stroke();
        }
      }
      frame = active || level > 0 ? requestAnimationFrame(paint) : 0;
    }
    function enter() {
      active = true;
      if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(paint);
      }
    }
    function leave() {
      active = false;
    }
    paint(0);
    column.addEventListener("pointerenter", enter);
    column.addEventListener("pointerleave", leave);
    if (column.matches(":hover")) enter();
    return () => {
      cancelAnimationFrame(frame);
      column.removeEventListener("pointerenter", enter);
      column.removeEventListener("pointerleave", leave);
    };
  }, [index]);
  return <canvas ref={ref} width="360" height="360" aria-hidden />;
}

const plates = ["infrastructure", "data", "protocol", "intelligence", "application"];

function LayerDetail({ layer }: { layer: number }) {
  return (
    <div className="sv-layer-detail" aria-hidden>
      {plates.map((plate, i) => {
        const offset = plates.length - 1 - i - layer;
        return (
          <i key={plate} data-offset={Math.max(-2, Math.min(3, offset))} style={art("plate-" + plate)} />
        );
      })}
    </div>
  );
}

function ArchitectureStack() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.18) entry.target.classList.add("sv-expanded");
        else if (!entry.isIntersecting) entry.target.classList.remove("sv-expanded");
      },
      { threshold: [0, 0.18] },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="sv-stack sv-architecture-stack" aria-hidden ref={ref}>
      <div>
        {plates.map((plate) => (
          <i key={plate} style={art("plate-" + plate)} />
        ))}
      </div>
    </div>
  );
}

function Home({ go, open }: Actions) {
  const [row, setRow] = useState(0);
  const [sector, setSector] = useState(0);
  return (
    <>
      <Connect />
      <Capability go={go} open={open} />
      <section className="sv-hive sv-inset">
        <Crystal />
        <div className="sv-water">FactoryHive</div>
        <Meta n={3} />
        <h2>工厂蜂巢，把AI真正嵌入工厂的每个部门</h2>
        <p>
          以多智能体协作为核心，连接企业知识与专家经验。让生产、质量、设备、工艺、采购、仓储、研发、销售、财务、人事与管理层共享同一套工作机制。
        </p>
        <div className="sv-note">
          <b>管理支持</b>
          <p>聚合经营数据、人员与决策信息，按部门权限提供实时分析。</p>
        </div>
        <div className="sv-note bottom">
          <b>生产运营</b>
          <p>关联订单、物料、设备、工艺与质检记录，及时识别生产风险。</p>
        </div>
        <Action click={() => go(1, "functions")} />
      </section>
      <section>
        <Heading
          n={4}
          title="工厂慧采，更易用的数据采集方案"
          en="FactoryClaw"
          sub="基于多模态大模型，理解界面操作与数据结构，无需改造现有系统，让制造企业的数据快速融入业务流程。"
        />
      </section>
      {collection.map(([title, en, short, body, img], i) => (
        <button
          key={title}
          className="sv-collect"
          aria-expanded={i === row}
          onClick={() =>
            i === row
              ? open(
                  title,
                  <>
                    <p>
                      {short} {body}
                    </p>
                    <Action click={() => go(3)}>技术架构</Action>
                  </>,
                )
              : setRow(i)
          }
        >
          {i === row ? <i style={art(img)} /> : <span>{num(i)}</span>}
          <div>
            <h3>{title}</h3>
            <span>{en}</span>
            {i === row && (
              <strong>
                了解详情 <ArrowRight size={14} />
              </strong>
            )}
          </div>
          <div>
            {short}
            {i === row && <p>{body}</p>}
          </div>
          {i === row ? <ArrowUpRight /> : <ArrowDownRight />}
        </button>
      ))}
      <Brain go={go} />
      <div className="sv-ticker">
        <div aria-hidden="true">
          {"FactoryClaw: Making Data Collection as Effortless as Breathing　·　".repeat(8)}
        </div>
      </div>
      <section id="vision">
        <Heading
          n={6}
          title="工厂智眸：可见、可控、可溯"
          en="Factory Vision"
          sub="双智能体中枢，赋能高层决策，让战略精准驱动现场执行。"
        />
        <div className="sv-vision">
          {["AI缺陷检测", "SOP流程AI监控", "AI无人化线边仓", "工厂AI监控"].map((t, i) => (
            <article key={t}>
              <VisionSymbol index={i} />
              <h3>{t}</h3>
              <p>
                {
                  [
                    "产品外观缺陷检测、尺寸精度测量、装配完整性检测、检测数据自动记录与追溯",
                    "标准作业流程合规检测、操作步骤顺序识别、作业时间监控、违规操作实时预警",
                    "物料自动识别与计数、库存实时盘点、缺料自动预警、智能补货建议",
                    "覆盖火灾、烟雾、安全帽、反光衣、玩手机、跌倒、翻越、装卸违规等29类识别能力",
                  ][i]
                }
              </p>
            </article>
          ))}
        </div>
      </section>
      <section className="sv-inset sv-promo">
        <Meta n={7} />
        <h2>工厂智宣，具有增长能力的系统资产</h2>
        <p>围绕产品参数与应用案例，持续积累客户可检索的行业知识。</p>
        <div className="sv-panes">
          <div>
            <h3>
              GEO
              <br />
              生成式引擎优化
            </h3>
            <i style={art("geo")} />
          </div>
          <div>
            <i style={art("seo")} />
            <Action click={() => go(2, "jobs")} />
            <h3>
              SEO
              <br />
              搜索引擎优化
            </h3>
          </div>
          <div>
            <h3>视觉引擎</h3>
            <i style={art("camera")} />
          </div>
        </div>
        <div className="sv-vertical">FactoryAI Promote</div>
      </section>
      <section>
        <Heading
          n={8}
          title="标杆客户与落地实践"
          en="Precision"
          sub="聚焦产线关键环节，贯通现场数据与业务系统，跟踪每一次改进的效果。"
        />
        <div className="sv-tabs">
          {sectors.map(([t], i) => (
            <button key={t} aria-pressed={sector === i} onClick={() => setSector(i)}>
              {t}
            </button>
          ))}
        </div>
        <div className="sv-cases">
          {[sector, (sector + 1) % sectors.length].map((i) => (
            <article key={i}>
              <i style={art(sectors[i][5])} />
              <h2>{sectors[i][0]}</h2>
              <span>核心场景 · {sectors[i][2]}</span>
              <p>
                痛点　{sectors[i][3]}
                <br />
                方案　{sectors[i][4]}
              </p>
              <div>
                {["订单准交率", "交付周期", "节省成本"].map((t, j) => (
                  <div key={t}>
                    <h2>
                      <Count value={[98, 50, 98][j]} />
                      <small>%</small>
                    </h2>
                    {t}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="sv-evo">
        <div className="sv-water">Evolution</div>
        <h2>工业底座，支撑长期演进</h2>
        <p>Industrial Foundation for Long-term Evolution</p>
        <ArchitectureStack />
        {layers.map(([t, en, d], i) => (
          <button key={t} onClick={() => go(3, "layer-" + i)}>
            <b>{num(i)}</b>
            <div>
              {t}
              <span>{en}</span>
            </div>
            <small>{d}</small>
          </button>
        ))}
      </section>
    </>
  );
}

function Architecture({ initial }: { initial: number }) {
  const [layer, setLayer] = useState(initial);
  const [board, setBoard] = useState(0);
  return (
    <>
      <section className="sv-layers" id="architecture">
        <div className="sv-edge">PRODUCT ECOSYSTEM</div>
        <LayerDetail layer={layer} />
        <div className="sv-layer" key={layer}>
          <h2>{layers[layer][0]}</h2>
          <span>{layers[layer][1]}</span>
          <Sparkles />
          {layer === 0 ? (
            <div className="sv-tags">
              {products.map(([title, english]) => (
                <b key={title}>
                  {title}
                  <small>{english}</small>
                </b>
              ))}
            </div>
          ) : (
            <div className="sv-tools">
              {layers[layer][2].split(" / ").map((t) => (
                <b key={t}>{t}</b>
              ))}
            </div>
          )}
        </div>
        <div className="sv-dots">
          {layers.map(([t], i) => (
            <button key={t} aria-label={t} aria-pressed={layer === i} onClick={() => setLayer(i)} />
          ))}
        </div>
      </section>
      <section className="sv-skills">
        <Heading
          n={3}
          title="六项关键能力"
          sub="连接生产运营与管理支持两大域，把业务知识、数据连接、决策逻辑与执行流程统一到一个协同平台。"
        />
        <div>
          {[Workflow, Bot, Cpu, Sparkles, ScanEye, CodeXml].map((Icon, i) => (
            <article key={i}>
              <div className="sv-mini">
                <Icon />
                {[0, 1, 2].map((k) => (
                  <span key={k}>
                    <Icon />
                  </span>
                ))}
              </div>
              <h3>{["Skills", "Agent", "MCP", "LLM路由", "视觉AI", "低代码"][i]}</h3>
              <p>
                {
                  [
                    "封装工艺流程",
                    "协调多部门任务",
                    "连接业务系统",
                    "智能分配模型",
                    "识别现场异常",
                    "编排应用流程",
                  ][i]
                }
              </p>
            </article>
          ))}
        </div>
      </section>
      <section>
        <Heading
          n={4}
          title="四类关键技术场景"
          sub="调用产线数据和设备知识，为异常分析、风险预测与设备管理提供依据。"
        />
        <div className="sv-charts">
          <div>
            RAG故障分析
            <AudioLines />
          </div>
          <i>
            <b>RAG故障分析</b>
          </i>
          <div>
            预测性分析
            <ScanEye />
          </div>
          <i>
            <svg viewBox="0 0 160 28" fill="none" stroke="currentColor">
              {[6, 13, 22].map((n, i) => (
                <path
                  key={n}
                  pathLength="1"
                  opacity={1 - i * 0.24}
                  d={"M0 14 C40 14 52 " + n + " 80 " + n + " S120 14 160 14"}
                />
              ))}
            </svg>
          </i>
          <div>
            设备指标AI分析
            <Cpu />
          </div>
          <div>
            设备AI管理
            <ChartNoAxesColumn />
          </div>
          <Bot />
          <Workflow />
        </div>
      </section>
      <section className="sv-boards">
        <Heading
          n={5}
          title="三类核心看板"
          sub="从车间现场到经营管理，按角色查看产线表现、订单进度和设备状态。"
        />
        <div key={board} style={art(["room", "control", "arm"][board])} />
        {["车间数据大屏", "领导驾驶舱看板", "设备监控看板"].map((t, i) => (
          <button key={t} aria-pressed={board === i} onClick={() => setBoard(i)}>
            <h2>{t}</h2>
            <span>{["Shop Floor Command Dashboard", "Leadership Cockpit", "Equipment Monitoring"][i]}</span>
            <p>
              {
                [
                  "以生产主管最常看的指标为核心，整合设备联网、制造执行和质量管理系统。实时了解各班组的产量、计划达成率与异常工位。",
                  "聚合订单交付、产能利用和经营成本，按业务单元比较目标完成进度。",
                  "查看设备负荷、运行状态和维修计划，按告警等级安排点检。",
                ][i]
              }
            </p>
          </button>
        ))}
      </section>
    </>
  );
}

function Solutions() {
  const [industry, setIndustry] = useState(1);
  const scenes = useRef<HTMLDivElement>(null);
  const [job, setJob] = useState(0);
  return (
    <>
      <section className="sv-industry" id="industries">
        <Heading
          n={1}
          title="四类重点行业"
          sub="围绕汽车零部件、注塑成型、产品组装与新能源电芯，匹配不同工艺的智能化方案。"
        />
        <div>
          <Sparkles />
          {[3, 0, 2, 4, 5].map((i) => (
            <button
              key={i}
              aria-pressed={industry === i}
              onClick={() => {
                setIndustry(i);
                scenes.current?.scrollTo({ left: 0 });
                scenes.current?.closest("section")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {sectors[i][0]}
              {i === 5 ? "" : "行业"}
              <span>{sectors[i][1]}</span>
              <b>+</b>
            </button>
          ))}
        </div>
      </section>
      <section id="scenes">
        <Heading n={2} title="四类典型客户场景" sub="从客户实际问题切入，将产品组合应用到一线生产流程。" />
        <div className="sv-scenes" ref={scenes}>
          {Array.from(new Set([industry, 0, 1, 2, 3, 4, 5]))
            .slice(0, 4)
            .map((i) => (
              <article
                key={i}
                className={i === 1 ? "sv-electronics" : undefined}
                style={i === 1 ? undefined : art(sectors[i][5])}
              >
                <h2>
                  {sectors[i][0]}
                  {i === 0 ? "工厂" : "企业"}
                </h2>
                <span>
                  {i === 1
                    ? "Electronic Manufacturing Enterprises"
                    : i === 0
                      ? "Automotive Parts Factories"
                      : sectors[i][1]}
                </span>
                {["痛点", "方案", "效果"].map((t, j) => (
                  <div key={t}>
                    {j === 0 ? <TriangleAlert /> : j === 1 ? <LayoutGrid /> : <CircleCheck />}
                    <b>{t}</b>
                    {
                      [
                        sectors[i][3],
                        sectors[i][4],
                        [
                          "缩短批次回查时间",
                          "减少装配返工",
                          "降低试模次数",
                          "缩短转线时间",
                          "快速定位问题电芯",
                          "降低延期风险",
                        ][i],
                      ][j]
                    }
                  </div>
                ))}
              </article>
            ))}
        </div>
      </section>
      <section className="sv-jobs" id="jobs">
        <Heading n={3} title="八个高价值业务切入口" en="" sub="选择关键业务场景，查看对应产品与执行方式。" />
        <article key={job}>
          <h3>
            {jobs[job][0]} <small>工厂{jobs[job][1]}</small>
          </h3>
          <p>{jobs[job][2]}</p>
        </article>
        <div>
          {jobs.map(([t], i) => (
            <button key={t} aria-pressed={job === i} onClick={() => setJob(i)}>
              {t}　 {num(i)}
            </button>
          ))}
        </div>
      </section>
      <section>
        <Heading n={4} title="看得见的业绩结果" />
        <div className="sv-results">
          {["决策效率提升", "排产效率提升", "质量追溯", "生产效率"].map((t, i) => (
            <div key={t}>
              <b>
                <Count value={[90, 50, 80, 50][i]} />%
              </b>
              {t}
            </div>
          ))}
        </div>
      </section>
      <section className="sv-summary">
        <h2>围绕目标进行高效组合方案</h2>
        <p>从关键场景和业务指标出发，组合知识、数据与视觉能力，逐步覆盖生产运营全流程。</p>
      </section>
    </>
  );
}
function News({ open }: { open: Open }) {
  const [cat, setCat] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [row, setRow] = useState(0);
  const [first, ...rest] = news.filter((a) => !cat || a[1] === cat);
  const more = (item: (typeof news)[number]) => (
    <Action
      click={() =>
        open(
          item[0],
          <>
            <time>2025.09.09</time>
            <p>{item[3]}</p>
            <p>{item[4]}</p>
          </>,
        )
      }
    >
      阅读更多
    </Action>
  );
  return (
    <>
      <section>
        <Heading
          n={3}
          en="News"
          title={
            <span className="sv-categories">
              {categories.map((t, i) => (
                <button
                  key={t}
                  aria-pressed={cat === i}
                  onClick={() => {
                    setCat(i);
                    setExpanded(false);
                    setRow(0);
                  }}
                >
                  {t}
                </button>
              ))}
            </span>
          }
        />
        <article className="sv-feature" key={first[0]}>
          <div style={art(first[2])} />
          <div>
            <h2>{first[0]}</h2>
            <time>2025.09.09</time>
            <p>{first[3]}</p>
            {more(first)}
          </div>
        </article>
        {rest.length > 0 && <Heading n={3} en="News" title="简讯" />}
      </section>
      {rest.slice(0, expanded ? undefined : 4).map((a, i) => (
        <article className="sv-brief" key={a[0]}>
          <button aria-expanded={row === i} onClick={() => setRow(row === i ? -1 : i)}>
            <span>{num(i)}</span>
            {a[0]}
            <time>2025.09.09</time>
          </button>
          {row === i && (
            <div>
              <div style={art(a[2])} />
              <div>
                <p>
                  {a[3]}
                  {a[4]}
                </p>
                {more(a)}
              </div>
            </div>
          )}
        </article>
      ))}
      {rest.length > 4 && !expanded && (
        <button className="sv-action sv-more" onClick={() => setExpanded(true)}>
          加载更多
          <ArrowDownRight />
        </button>
      )}
    </>
  );
}

function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now: number) {
        const progress = Math.min(1, Math.max(0, (now - start) / 1050));
        el.textContent = String(Math.round(value * (1 - (1 - progress) ** 2)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return <span ref={ref}>0</span>;
}
function Inquiry() {
  const [message, setMessage] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        try {
          await navigator.clipboard.writeText(Array.from(data, ([k, v]) => k + "：" + v).join("\n"));
          setMessage("已复制咨询需求");
        } catch {
          setMessage("无法访问剪贴板，请手动复制表单内容");
        }
      }}
      onChange={() => setMessage("")}
    >
      <h2>开启您的制造选型方案</h2>
      <div className="sv-fields">
        {[
          ["姓名", "请输入姓名"],
          ["公司", "请输入公司名称"],
          ["联系电话/微信号", "请输入联系电话或微信号"],
        ].map(([t, placeholder]) => (
          <label
            key={t}
            onClick={(e) => {
              if (e.target === e.currentTarget) e.preventDefault();
            }}
          >
            {t}
            <input name={t} placeholder={placeholder} required pattern=".*\S.*" />
          </label>
        ))}
      </div>
      {[
        ["您所在的行业", "汽车零部件", "电子制造", "机械加工", "其他"],
        [
          "当前痛点（多选）",
          "系统封闭，数据孤岛",
          "排产效率低",
          "质量追溯困难",
          "安全事故频发",
          "获客难，品牌弱",
          "其他",
        ],
        [
          "感兴趣的产品（多选）",
          "工厂慧采 · 数据采集",
          "工厂智宣 · AI营销",
          "工厂蜂巢 · 生产运营",
          "工厂智脑 · 智能决策",
          "工厂智眸 · 视觉监控",
          "全套解决方案",
        ],
      ].map(([title, ...options], i) => (
        <fieldset key={title}>
          <legend>{title}</legend>
          {options.map((v, j) => (
            <label key={v}>
              <input type={i ? "checkbox" : "radio"} defaultChecked={!j} name={title} value={v} />
              {v}
            </label>
          ))}
        </fieldset>
      ))}
      <button className="sv-action" type="submit">
        复制咨询需求
      </button>
      <p role="status">{message}</p>
    </form>
  );
}

function Finder({ go, open }: Actions) {
  const [q, setQ] = useState("");
  const items = [
    ...nav.map((t, i) => ({ t, run: () => go(i) })),
    ...products.map(([t, en, , d]) => ({ t: t + " · " + en, run: () => open(t, <p>{d}</p>) })),
    ...news.map(([t, , , a, b]) => ({
      t,
      run: () =>
        open(
          t,
          <>
            <p>{a}</p>
            <p>{b}</p>
          </>,
        ),
    })),
  ].filter(({ t }) => t.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <input
        aria-label="搜索关键词"
        placeholder="搜索产品、栏目或新闻"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {items.map(({ t, run }) => (
        <button className="sv-result" key={t} onClick={run}>
          {t}
          <ArrowUpRight size={16} />
        </button>
      ))}
      {!items.length && <p>未找到相关内容</p>}
    </>
  );
}

export function KalosLandingPageSvhit() {
  const [page, setPage] = useState(0);
  const [initial, setInitial] = useState(0);
  const [modal, setModal] = useState<{ title: string; body: ReactNode } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const navigationFrame = useRef(0);
  useEffect(() => {
    const element = root.current!;
    function updateScroll() {
      const top = element.getBoundingClientRect().top;
      element.classList.toggle("sv-scrolled", top < -8);
      element.classList.toggle("sv-show-top", top < -320);
    }
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", updateScroll, true);
  }, []);
  useEffect(() => () => cancelAnimationFrame(navigationFrame.current), []);
  useEffect(() => {
    if (modal) {
      dialog.current?.showModal();
      dialog.current?.focus();
      dialog.current?.scrollTo(0, 0);
    }
  }, [modal]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("sv-visible");
            observer.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    const nodes = root.current!.querySelectorAll(
      "section, .sv-track, .sv-dept, .sv-panes, .sv-vision, .sv-charts, .sv-scenes, .sv-industry > div:last-child, .sv-brain article, .sv-brief, .sv-feature, .sv-collect, .sv-decisions, footer",
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [page]);
  const open: Open = (title, body) => setModal({ title, body });
  function go(i: number, anchor?: string) {
    dialog.current?.close();
    setPage(i);
    setInitial(anchor?.startsWith("layer-") ? Number(anchor.slice(-1)) : 0);
    cancelAnimationFrame(navigationFrame.current);
    navigationFrame.current = requestAnimationFrame(() => {
      const node = anchor
        ? root.current?.querySelector("#" + (anchor.startsWith("layer-") ? "architecture" : anchor))
        : root.current;
      node?.scrollIntoView({ block: "start" });
    });
  }
  const consult = () => go(6);
  const channels = (
    <div className="sv-channels">
      <button aria-label="联系电话" onClick={() => open("联系电话", <p>400-000-0000</p>)}>
        <Phone />
      </button>
      <button
        aria-label="咨询需求"
        onClick={() =>
          page === 6 ? root.current?.querySelector("form")?.scrollIntoView({ behavior: "smooth" }) : consult()
        }
      >
        <MessageCircle />
      </button>
      <button
        aria-label="电子邮箱"
        onClick={() => open("电子邮箱", <a href="mailto:kalos@example.com">kalos@example.com</a>)}
      >
        <Mail />
      </button>
    </div>
  );
  return (
    <div className="svhit" ref={root} lang="zh-CN">
      <header>
        <button className="sv-logo" onClick={() => go(0)}>
          <BrandMark />
          Kalos
        </button>
        <nav>
          {menu.map((i) => (
            <button
              key={i}
              aria-label={nav[i]}
              aria-current={page === i ? "page" : undefined}
              onClick={() => go(i)}
            >
              {i === 0 ? <House fill="currentColor" /> : nav[i]}
            </button>
          ))}
        </nav>
        <button aria-label="搜索" onClick={() => open("站内搜索", <Finder go={go} open={open} />)}>
          <Search />
        </button>
        <button
          aria-label="English overview"
          onClick={() =>
            open(
              "Kalos · AI for Manufacturing",
              <p>
                Kalos connects production data, factory operations and business decisions. Our five products
                bring industrial AI to visual inspection, production planning, data collection, workplace
                collaboration and marketing.
              </p>,
            )
          }
        >
          <Globe />
        </button>
        <Action click={consult}>预约咨询</Action>
      </header>
      <div className="sv-page" key={page}>
        <div className={"sv-hero hero-" + page}>
          {page === 3 && <ArchitectureStack />}
          {[2, 3, 5].includes(page) && <div className="sv-edge">PRODUCT ECOSYSTEM</div>}
          {page === 6 && (
            <>
              <Inquiry />
              {channels}
            </>
          )}
          <h1>{pageTitle[page]}</h1>
          <p>{intro[page]}</p>
          {page === 0 && <Action click={consult}>预约演示</Action>}
        </div>
        {page === 5 && <About />}
        {page === 1 && (
          <>
            <Capability full go={go} open={open} />
            <Decisions go={go} />
          </>
        )}
        {page === 0 && <Home go={go} open={open} />}

        {page === 3 && <Architecture key={initial} initial={initial} />}
        {page === 2 && <Solutions />}
        {page === 4 && <News open={open} />}
        {page === 3 && (
          <section className="sv-summary sv-industrial">
            <h2>构建可持续维护的AI平台与工业应用</h2>
            <p>连接工厂系统、现场设备和智能体，支持按场景扩展。</p>
          </section>
        )}
        {page !== 4 && page !== 6 && (
          <section className="sv-cta">
            <div>
              <h2>
                {
                  [
                    "场景切入，逐步构建整厂能力",
                    "围绕核心产品，规划更完整的网站信息架构",
                    "开启您工厂的智能制造变革",
                    "架构先行，为业务持续赋能",
                    "",
                    "携手让制造拥有智能",
                  ][page]
                }
              </h2>
              <span>
                Start with a single scenario, and progressively
                <br />
                build full-factory capabilities.
              </span>
            </div>
            <Action click={consult}>预约咨询</Action>
          </section>
        )}
        {page !== 6 && (
          <footer>
            <div>
              <BrandMark />
              <h3>中程制造 · AI for Manufacturing</h3>
              <p>让智能制造普惠每一家工厂</p>
              <h3>联系我们</h3>
              <p>
                <Phone />
                400-000-0000
                <br />
                <Mail />
                kalos@example.com
                <br />
                <MapPin />
                北京市海淀区
              </p>
              <h3>关注我们</h3>
              {channels}
            </div>
            {[
              ["首页产品", ...menu.slice(1).map((i) => nav[i])],
              ["核心产品", ...products.map((a) => a[0])],
              ["重点场景", ...sectors.slice(0, 5).map((a) => a[0])],
            ].map(([title, ...links], i) => (
              <div key={title}>
                <h3>{title}</h3>
                {links.map((t, j) => (
                  <button
                    key={t}
                    onClick={() =>
                      i === 0
                        ? go(menu[j + 1])
                        : open(
                            t,
                            <>
                              <p>{i === 1 ? products[j][3] : sectors[j][4]}</p>
                              <Action click={() => go(i)} />
                            </>,
                          )
                    }
                  >
                    {t}
                  </button>
                ))}
              </div>
            ))}
            <div className="sv-water">
              AI for
              <br />
              Manufacturing
            </div>
            <small>Copyright © 2025–2026 中程制造科技有限公司 版权所有</small>
          </footer>
        )}
      </div>
      <button
        className="sv-back-top"
        aria-label="回到顶部"
        onClick={() => {
          root.current?.querySelector<HTMLButtonElement>(".sv-logo")?.focus({ preventScroll: true });
          root.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      >
        <ArrowUp size={21} />
      </button>
      <dialog
        tabIndex={-1}
        ref={dialog}
        aria-labelledby="sv-title"
        onClose={() => {
          if (!dialog.current?.open) setModal(null);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <button aria-label="关闭" onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
          <h2 id="sv-title">{modal?.title}</h2>
          {modal?.body}
        </div>
      </dialog>
    </div>
  );
}
