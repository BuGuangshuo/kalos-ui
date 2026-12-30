import { UseCaseSection } from "@/components/use-case-section";
import { readFile } from "node:fs/promises";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { visualGroups } from "@/lib/visuals";
import { componentPrompt } from "@/lib/component-prompt";
import { installerCommand } from "@/lib/installer";
import { site } from "@/lib/site";
import { PreviewTabs } from "@/components/preview-tabs";
import { ComponentInstallation } from "@/components/component-installation";
import { CodeBlock } from "@/components/code-block";
import { ReferenceTable } from "@/components/reference-table";
import { PagePagination } from "@/components/page-pagination";
import { KalosInspectAgentCard } from "@/registry/kalos/kalos-inspect-agent-card";
import { KalosInspectComposer } from "@/registry/kalos/kalos-inspect-composer";
import { KalosLayerStack } from "@/registry/kalos/kalos-layer-stack";
import { KalosTemplateReveal } from "@/registry/kalos/kalos-template-reveal";
import { KalosLogoCluster } from "@/registry/kalos/kalos-logo-cluster";
import { KalosEnrichmentOrbit } from "@/registry/kalos/kalos-enrichment-orbit";
import { AgentModePreview } from "@/components/agent-mode-preview";
import { VoiceOrbDemo } from "@/components/voice-orb-demo";
import { KalosVoiceCapture } from "@/registry/kalos/kalos-voice-capture";
import { BlurCrossfadeDemo } from "@/components/blur-crossfade-demo";
import { TiltCardDemo } from "@/components/tilt-card-demo";
import { TextRevealDemo } from "@/components/text-reveal-demo";
import { KalosIrisGradient } from "@/registry/kalos/kalos-iris-gradient";

type Props = { params: Promise<{ slug: string }> };

const visuals = visualGroups.flatMap(group => group.items);

export const dynamicParams = false;
export function generateStaticParams() {
  return visuals.map(item => ({ slug: item.slug.slice(6) }));
}

async function getVisual(params: Props["params"]) {
  const { slug } = await params;
  return visuals.find(item => item.href === `/visuals/${slug}`) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const item = await getVisual(params);
  return { title: `${item.english} ${item.title}`, description: item.description };
}

export default async function VisualPage({ params }: Props) {
  const item = await getVisual(params);
  const { slug, component, description, english, title } = item;
  const index = visuals.indexOf(item);
  const inspect = slug.startsWith("kalos-inspect-");
  const styleSlug = inspect ? "kalos-inspect" : slug;
  const [tsx, styles, scene, logo] = await Promise.all([
    readFile(`registry/kalos/${slug}.tsx`, "utf8"),
    readFile(`components/ui/${styleSlug}-styles.ts`, "utf8"),
    inspect ? readFile("components/ui/kalos-inspect.tsx", "utf8")
      : slug === "kalos-template-reveal" ? readFile("components/ui/kalos-usage-screen.tsx", "utf8") : "",
    slug === "kalos-template-reveal" ? readFile("components/ui/kalos-workspace-logo.tsx", "utf8") : "",
  ]);
  const combined = tsx.replace(/^import .* from "@\/components\/ui\/kalos-(?:inspect|usage-screen)";$/m,
    () => scene.replace('"use client";', ""))
    .replace(/^import .* from "@\/components\/ui\/kalos-workspace-logo";$/gm, "")
    .concat(logo);
  const source = combined.replace(`import { styleHref, styleText } from "@/components/ui/${styleSlug}-styles";`, () => styles.replaceAll("export const", "const"));
  const example = slug === "kalos-tilt-card" ? `import { KalosTiltCard } from "@/components/ui/kalos-tilt-card";

export default function Example() {
  return <KalosTiltCard maxTilt={10} perspective={900} scale={1.02} glare />;
}` : slug === "kalos-blur-crossfade" ? `"use client";

import { useState } from "react";
import { KalosBlurCrossfade } from "@/components/ui/kalos-blur-crossfade";

export default function Example() {
  const [saved, setSaved] = useState(false);
  return (
    <button type="button" aria-pressed={saved} onClick={() => setSaved(!saved)}>
      <KalosBlurCrossfade id={Number(saved)} as="span" morph="both" duration={380} blur={6}>
        {saved ? "已收藏" : "收藏"}
      </KalosBlurCrossfade>
    </button>
  );
}` : slug === "kalos-text-reveal" ? `import { KalosTextReveal } from "@/components/ui/kalos-text-reveal";

export default function Example() {
  return (
    <KalosTextReveal
      as="h2"
      text="本周新增了 12 份文档"
      by="char"
      stagger={40}
      once={false}
    />
  );
}` : slug === "kalos-voice-orb" ? `"use client";

import { useState } from "react";
import { KalosVoiceOrb } from "@/components/ui/kalos-voice-orb";

const states = ["idle", "listening", "thinking", "speaking"] as const;

export default function Example() {
  const [index, setIndex] = useState(0);
  return (
    <KalosVoiceOrb
      state={states[index]}
      onPress={() => setIndex(i => (i + 1) % states.length)}
    />
  );
}` : `import { ${component} } from "@/components/ui/${slug}";

export default function Example() {
  return <${component} style={{ ${inspect ? "height: 480" : slug === "kalos-template-reveal" ? "maxWidth: 894" : slug === "kalos-logo-cluster" ? "maxWidth: 380" : slug === "kalos-enrichment-orbit" || slug === "kalos-layer-stack" ? "maxWidth: 560" : "height: 520"} }} />;
}`;
  const prompt = componentPrompt({
    name: english, description, example, installation: installerCommand(site.url, "npm", slug),
    docsUrl: site.url + item.href, registryUrl: `${site.url}/r/${slug}.json`,
  });
  return (
    <article className="detail-content">
      <nav className="breadcrumbs" aria-label="面包屑导航">
        <Link href="/visuals">视觉</Link><ChevronRight />{item.category}<ChevronRight />{english}
      </nav>
      <header className="detail-title">
        <h1 className="component-title">{english}<span>{title}</span></h1>
        <p>{description}</p>
      </header>
      <section id="preview">
        <PreviewTabs slug={slug} source={source} prompt={prompt}>
          <div className="visual-stage">
            {slug === "kalos-agent-mode" && <AgentModePreview />}
            {slug === "kalos-inspect-agent-card" && <KalosInspectAgentCard />}
            {slug === "kalos-inspect-composer" && <KalosInspectComposer />}
            {slug === "kalos-voice-capture" && <KalosVoiceCapture />}
            {slug === "kalos-voice-orb" && <VoiceOrbDemo />}
            {slug === "kalos-logo-cluster" && <KalosLogoCluster className="cluster-preview" />}
            {slug === "kalos-enrichment-orbit" && <KalosEnrichmentOrbit className="orbit-preview" />}
            {slug === "kalos-layer-stack" && <KalosLayerStack className="layer-stack-preview" />}
            {slug === "kalos-template-reveal" && <KalosTemplateReveal />}
            {slug === "kalos-blur-crossfade" && <BlurCrossfadeDemo />}
            {slug === "kalos-tilt-card" && <TiltCardDemo />}
            {slug === "kalos-text-reveal" && <TextRevealDemo />}
            {slug === "kalos-iris-gradient" && <KalosIrisGradient />}
          </div>
        </PreviewTabs>
      </section>
      <UseCaseSection slug={slug} />
      <ComponentInstallation slug={slug} />
      <section id="usage"><h2>使用</h2><CodeBlock code={example} language="tsx" /></section>
      <ReferenceTable props={item.props} keyboard={slug === "kalos-layer-stack" ? [
        ["Tab", "聚焦当前选中项。"],
        ["↑ / ↓", "循环选择上一层或下一层。"],
      ] : []} />
      <PagePagination previous={visuals[index - 1]} next={visuals[index + 1]} />
    </article>
  );
}
