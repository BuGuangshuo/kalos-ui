"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { KalosSegmentedControl } from "@/registry/kalos/kalos-segmented-control";
import { type CSSProperties, useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import {
  Monitor,
  Workflow,
  MessagesSquare,
  ChartColumn,
  ChartSpline,
  Inbox,
  Kanban,
  Database,
  Bot,
  TextSearch,
  LayoutDashboard,
  Users,
  MessageSquareCode,
  ChartPie,
  PanelsTopLeft,
  Table2,
  Columns3,
  Factory,
  Images,
  Camera,
  Zap,
  SquareTerminal,
  NotebookText,
  Headset,
  Activity,
} from "lucide-react";
import {
  agentAgentRunTemplate,
  agentAiWorkflowBuilderTemplate,
  aiChatStartTemplate,
  agentThreadTemplate,
  agentWorkflowBuilderTemplate,
  dashboardCardTemplate,
  dashboardUsageTemplate,
  dashboardMailInboxTemplate,
  dashboardTaskBoardTemplate,
  dashboardDatabaseTemplate,
  agentAssistantOverviewTemplate,
  agentPromptExplorerTemplate,
  dashboardMixBTemplate,
  dashboardAnalyticsTemplate,
  dashboardMixATemplate,
  dashboardTableTemplate,
  aiChatDoubleSidebarTemplate,
  landingPageIMCTemplate,
  landingPageAction5ProTemplate,
  landingPageSvhitTemplate,
  sidebarTemplates,
  scalesWithParent,
} from "@/lib/templates";
import { KalosTemplateReveal as TemplateReveal } from "@/registry/kalos/kalos-template-reveal";
import { ComponentGallery } from "./gallery";
import { showcaseGroups } from "./groups";

const AgentModePreview = dynamic(() => import("@/components/agent-mode-preview").then(m => m.AgentModePreview));
const VoiceOrbPreview = dynamic(() => import("@/components/voice-orb-demo").then(m => m.VoiceOrbPreview));
const VoiceCapture = dynamic(() => import("@/registry/kalos/kalos-voice-capture").then(m => m.KalosVoiceCapture));
const LogoCluster = dynamic(() => import("@/registry/kalos/kalos-logo-cluster").then(m => m.KalosLogoCluster));
const EnrichmentOrbit = dynamic(() => import("@/registry/kalos/kalos-enrichment-orbit").then(m => m.KalosEnrichmentOrbit));
const InspectAgentCard = dynamic(() => import("@/registry/kalos/kalos-inspect-agent-card").then(m => m.KalosInspectAgentCard));
const InspectComposer = dynamic(() => import("@/registry/kalos/kalos-inspect-composer").then(m => m.KalosInspectComposer));
const LayerStack = dynamic(() => import("@/registry/kalos/kalos-layer-stack").then(m => m.KalosLayerStack));
const BlurCrossfadeDemo = dynamic(() => import("@/components/blur-crossfade-demo").then(m => m.BlurCrossfadeDemo));
const TiltCardDemo = dynamic(() => import("@/components/tilt-card-demo").then(m => m.TiltCardDemo));
const TextRevealDemo = dynamic(() => import("@/components/text-reveal-demo").then(m => m.TextRevealDemo));
const IrisGradient = dynamic(() => import("@/registry/kalos/kalos-iris-gradient").then(m => m.KalosIrisGradient));
const CatalogPreview = dynamic(() => import("@/components/catalog-preview").then((m) => m.CatalogPreview));
const CatalogBlockPreview = dynamic(() =>
  import("@/components/catalog-block-preview").then((m) => m.CatalogBlockPreview),
);

const visualPreviews = {
  "kalos-agent-mode": <AgentModePreview />,
  "kalos-inspect-agent-card": <InspectAgentCard />,
  "kalos-inspect-composer": <InspectComposer />,
  "kalos-voice-capture": <VoiceCapture />,
  "kalos-voice-orb": <VoiceOrbPreview />,
  "kalos-logo-cluster": <LogoCluster className="cluster-preview" />,
  "kalos-enrichment-orbit": <EnrichmentOrbit />,
  "kalos-layer-stack": <LayerStack />,
  "kalos-template-reveal": <TemplateReveal />,
  "kalos-blur-crossfade": <BlurCrossfadeDemo />,
  "kalos-tilt-card": <TiltCardDemo compact />,
  "kalos-text-reveal": <TextRevealDemo compact />,
  "kalos-iris-gradient": <IrisGradient />,
};

function PreviewGrid({ items }: { items: (typeof showcaseGroups)[number]["items"] }) {
  return (
    <div className="kh-grid">
      {items.map((item) => {
        const href = "href" in item ? item.href : "/components/" + item.slug;
        return (
          <article key={item.slug}>
            <div className="kh-stage">
              <div className="kh-live">
                {"href" in item ? (
                  item.slug === "kalos-tilt-card" || item.slug === "kalos-layer-stack" || item.slug === "kalos-blur-crossfade" ? (
                    <div className="kh-visual-preview">{visualPreviews[item.slug]}</div>
                  ) : item.slug === "kalos-template-reveal" ? (
                    <>
                      <div className="kh-visual-preview" inert>{visualPreviews[item.slug]}</div>
                      <Link className="absolute inset-0" href={href} tabIndex={-1} aria-hidden="true" prefetch={false} />
                    </>
                  ) : (
                    <Link className="kh-visual-preview" href={href} tabIndex={-1} aria-hidden="true" prefetch={false}>
                      {visualPreviews[item.slug]}
                    </Link>
                  )
                ) : item.category === "Block" ? (
                  <CatalogBlockPreview slug={item.slug} />
                ) : (
                  <CatalogPreview slug={item.slug} />
                )}
              </div>
            </div>
            <div className="kh-meta">
              <Link href={href} prefetch={false}>
                {item.english}
                <span>{item.title}</span>
              </Link>
              <p>
                {item.slug === "kalos-voice-orb"
                  ? "粒子球随待机、聆听、思考和说话状态变形。"
                  : item.description}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

const screens = [
  [dashboardUsageTemplate, ChartSpline],
  [dashboardMailInboxTemplate, Inbox],
  [dashboardTaskBoardTemplate, Kanban],
  [dashboardDatabaseTemplate, Database],
  [agentAssistantOverviewTemplate, Bot],
  [agentPromptExplorerTemplate, TextSearch],
  [agentAgentRunTemplate, Users],
  [agentAiWorkflowBuilderTemplate, MessageSquareCode],
  [aiChatStartTemplate, Monitor],
  [agentThreadTemplate, MessagesSquare],
  [agentWorkflowBuilderTemplate, Workflow],
  [dashboardCardTemplate, LayoutDashboard],
  [dashboardMixBTemplate, ChartColumn],
  [dashboardAnalyticsTemplate, ChartPie],
  [dashboardMixATemplate, PanelsTopLeft],
  [dashboardTableTemplate, Table2],
  [aiChatDoubleSidebarTemplate, Columns3],
  [landingPageIMCTemplate, Images],
  [landingPageAction5ProTemplate, Camera],
  [landingPageSvhitTemplate, Factory],
  [sidebarTemplates[0], Zap],
  [sidebarTemplates[1], SquareTerminal],
  [sidebarTemplates[2], NotebookText],
  [sidebarTemplates[3], Headset],
  [sidebarTemplates[4], Activity],
] as const;
function Screens() {
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = tabs.current;
    const last = list?.querySelector("button:last-child");
    if (!list || !last) return;
    const observer = new IntersectionObserver(([entry]) => {
      list.toggleAttribute("data-more", entry.intersectionRatio < 0.98);
    }, { root: list, threshold: 0.98 });
    observer.observe(last);
    return () => observer.disconnect();
  }, []);

  const [active, setActive] = useState(0);
  const [current, setCurrent] = useState(0);
  const [finished, setFinished] = useState(false);
  const [requested, setRequested] = useState(() => new Set([0]));
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set());
  // A fixed thumbnail cannot match both viewport scales. Slide in the live frame directly.
  const waiting = scalesWithParent(screens[active][0]) && !loaded.has(active);
  const sliding = active !== current && !waiting;

  // Warm one interactive preview at a time after the reveal. A tab can
  // always jump the queue, even while another frame is still loading.
  useEffect(() => {
    if (!finished || sliding || requested.size !== loaded.size) return;
    // Landing pages and sidebars load on hover, focus or selection.
    const index = screens.findIndex(([template], i) =>
      template.category !== "Landing Page" && template.category !== "Sidebar" && !requested.has(i));
    if (index === -1) return;
    const warm = () => setRequested(previous => new Set(previous).add(index));
    if (typeof window.requestIdleCallback === "function") {
      const idle = window.requestIdleCallback(warm, { timeout: 1000 });
      return () => window.cancelIdleCallback(idle);
    }
    const timer = window.setTimeout(warm, 250);
    return () => window.clearTimeout(timer);
  }, [finished, sliding, requested, loaded]);

  function preloadScreen(index: number) {
    if (!finished || index === active || requested.has(index)) return;
    setRequested(previous => new Set(previous).add(index));
  }

  function selectScreen(index: number) {
    if (index === active) return;
    preloadScreen(index);
    if (sliding) setCurrent(active);
    setActive(index);
  }

  const [focus, setFocus] = useState<{ x: number; y: number }>();
  const section = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const started = inView && !!focus;
  const isLoading = useEffectEvent(() => !started);

  useEffect(() => {
    const target = section.current;
    if (!target || started) return;

    // Fall back to half the viewport only when half the section cannot fit.
    let observer: IntersectionObserver;
    const observe = () => {
      observer?.disconnect();
      const height = target.getBoundingClientRect().height;
      const threshold = height > window.innerHeight * 2 ? window.innerHeight / (2 * height) : 0.5;
      observer = new IntersectionObserver(([entry]) => {
        setInView(entry.intersectionRatio >= threshold);
      }, { threshold });
      observer.observe(target);
    };
    const resize = new ResizeObserver(observe);
    resize.observe(target);
    window.addEventListener("resize", observe);
    return () => {
      resize.disconnect();
      observer?.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, [started]);

  useLayoutEffect(() => {
    const target = section.current;
    if (!target || finished) return;

    window.dispatchEvent(new Event("kh-scroll-ready"));
    const top = 88;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    // Preserve deep links and history restoration, but catch scrolling before hydration.
    let armed = !location.hash && navigation?.type !== "back_forward";
    let loadingTimeout: number | undefined;

    const root = document.documentElement;
    let locked = false;
    const unlock = () => {
      if (!locked) return;
      locked = false;
      root.classList.remove("kh-screens-locked");
      window.clearTimeout(loadingTimeout);
      loadingTimeout = undefined;
    };
    const align = () => {
      const offset = target.getBoundingClientRect().top - top;
      if (Math.abs(offset) > 0.5) {
        window.scrollTo({ top: window.scrollY + offset, behavior: "instant" });
      }
    };
    const hold = () => {
      locked = true;
      root.classList.add("kh-screens-locked");
      align();
      // A single large scroll can skip every IntersectionObserver threshold.
      setInView(true);
      // Release a stalled load, but let a late-starting animation finish.
      loadingTimeout = window.setTimeout(() => {
        if (isLoading()) release();
      }, 8000);
    };
    const onScroll = () => {
      // Inertial scroll updates can still arrive after overflow is locked.
      if (locked) return align();
      const offset = target.getBoundingClientRect().top - top;
      if (offset >= -1) armed = true;
      if (armed && offset <= 1) hold();
    };
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented || !event.deltaY) return;
      const unit = event.deltaMode === 1 ? 20 : event.deltaMode === 2 ? window.innerHeight : 1;
      if (event.deltaY < 0) {
        if (!locked) return;
        // The first upward wheel event still targets the non-scrollable root.
        event.preventDefault();
        unlock();
        window.scrollBy({ top: event.deltaY * unit, behavior: "instant" });
        return;
      }
      if (locked) {
        event.preventDefault();
        return;
      }
      const offset = target.getBoundingClientRect().top - top;
      if (offset >= -1) armed = true;
      if (!armed || offset > Math.max(1, event.deltaY * unit)) return;
      event.preventDefault();
      hold();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (["ArrowUp", "PageUp", "Home"].includes(event.key) || (event.shiftKey && event.key === " ")) {
        unlock();
      }
    };
    function release() {
      unlock();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll);
    onScroll();
    return release;
  }, [finished]);

  const measurePreview = useCallback((frame: HTMLIFrameElement | null) => {
    if (!frame) return;
    const screen = frame.parentElement!;
    const measure = () => {
      const logo = frame.contentDocument?.querySelector(".usage-showcase[data-reveal-state] .ac-logo");
      if (!frame.offsetWidth || !logo) return;
      const box = logo.getBoundingClientRect();
      // The iframe is scaled from its top left, independently of the camera.
      const scale = screen.clientWidth / frame.offsetWidth;
      setFocus({
        x: (frame.clientLeft + box.left + box.width / 2) * scale,
        y: (frame.clientTop + box.top + box.height / 2) * scale,
      });
    };
    // The preview can hydrate either before or after the parent attaches its ref.
    const onReady = (event: MessageEvent) => {
      if (event.source === frame.contentWindow && event.origin === location.origin &&
          event.data?.type === "kalos-template-ready") measure();
    };
    window.addEventListener("message", onReady);
    const observer = new ResizeObserver(measure);
    observer.observe(screen);
    frame.addEventListener("load", measure);
    measure();
    return () => {
      observer.disconnect();
      frame.removeEventListener("load", measure);
      window.removeEventListener("message", onReady);
    };
  }, []);

  return (
    <section ref={section} id="screens" className="kh-screens">
      <div className="kh-heading">
        <h2>完整的模版应用</h2>
        <p>开箱即用的响应式模板，更快地启动项目。具备高效的灵活性、可编辑性和生产就绪性。</p>
      </div>
      <div className="kh-layout" inert={!finished}>
        <div ref={tabs} className="kh-side kh-screen-tabs" data-ready={started}>
          {finished && (
            <span aria-hidden="true" className="kh-screen-indicator"
              style={{ transform: `translateY(calc(${active} * (100% + var(--tab-gap))))` }} />
          )}
          {screens.map(([{ slug, title }, Icon], i) => (
            <button
              key={slug}
              style={{ animationDelay: `${2184 + i * 53}ms` }}
              aria-pressed={active === i}
              onPointerEnter={() => preloadScreen(i)}
              onFocus={() => preloadScreen(i)}
              onClick={() => selectScreen(i)}
            >
              <Icon />
              {title}
            </button>
          ))}
        </div>
        <div className="kh-screen-stage" data-ready={started}>
          <TemplateReveal
            className="kh-screen-reveal"
            trigger="view"
            focus={focus}
            onDone={() => setFinished(true)}
            zoom={2.25}
          >
            <div className="kh-screen" data-reveal="workspace" data-direction={active > current ? "down" : "up"}>
              {screens.map(([template], index) => {
                // Keep the original Usage iframe mounted so its sidebar state survives tab changes.
                const opening = index === 0;
                const ready = opening || loaded.has(index);
                const incoming = sliding && index === active;
                const visible = index === current;
                return (
                  <div key={template.slug} className="kh-screen-frame"
                    data-motion={incoming ? "enter" : visible && sliding ? "exit" : undefined}
                    data-loading={opening || scalesWithParent(template) ? undefined : !ready}
                    style={{
                      visibility: visible || incoming ? "visible" : "hidden",
                      "--thumbnail-light": `url("/templates/${template.slug}-${template.fixedTheme ?? "light"}.webp")`,
                      "--thumbnail-dark": `url("/templates/${template.slug}-${template.fixedTheme ?? "dark"}.webp")`,
                    } as CSSProperties}
                    inert={!visible || active !== current || !ready}
                    onAnimationEnd={incoming ? () => setCurrent(index) : undefined}
                  >
                    {requested.has(index) && (
                      <iframe
                        ref={opening ? measurePreview : undefined}
                        title={`${template.title}模版交互预览`}
                        onLoad={() => setLoaded(previous => new Set(previous).add(index))}
                        src={opening ? `${template.previewHref}?reveal=1` : template.previewHref} />
                    )}
                  </div>
                );
              })}
            </div>
          </TemplateReveal>
        </div>
      </div>
    </section>
  );
}
function LibraryShowcase() {
  const [category, setCategory] = useState(showcaseGroups[0].label);
  return (
    <section id="library" className="kh-section">
      <div className="kh-heading">
        <h2>
          专为智能体设计
          <br />
          随心搭配您的应用
        </h2>
        <p>
          提供Agent看板、工具调用、工作流轨迹与审批等模块，以及周边的界面、组件和动效。各模块均为独立文件，可按需自定义修改。
        </p>
      </div>
      <div className="flex flex-col gap-6">
        <KalosSegmentedControl
          className="self-center"
          variant="pill"
          kind="tabs"
          aria-label="示例分类"
          value={category}
          onChange={setCategory}
          options={showcaseGroups.map(({ label, Icon, count }) => ({
            value: label,
            label,
            icon: <Icon strokeWidth={1.6} />,
            count,
            controls: `library-${label}`,
          }))}
        />
        {showcaseGroups.map(({ label, items }) => (
          <div key={label} id={`library-${label}`} role="tabpanel" aria-label={label} hidden={category !== label}>
            {category === label && <PreviewGrid items={items} />}
          </div>
        ))}
      </div>
    </section>
  );
}

export function ExamplesSection() {
  return (
    <>
      <LibraryShowcase />
      <Screens />
      <ComponentGallery />
    </>
  );
}
