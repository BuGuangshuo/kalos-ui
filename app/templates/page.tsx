import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TemplateGallery } from "@/components/templates/template-gallery";
import { buttonVariants } from "@/components/ui/button";
import { templates } from "@/lib/templates";
import { KalosIrisGradient } from "@/registry/kalos/kalos-iris-gradient";
import { KalosTextReveal } from "@/registry/kalos/kalos-text-reveal";
import styles from "@/components/templates/template-gallery.module.css";

export const metadata: Metadata = {
  title: "Template",
  description: "每个模版对应一类应用，只包含所需的页面。",
};

export default function TemplatesPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="templates-hero-title">
        <div className={styles.heroBackground} aria-hidden="true">
          <KalosIrisGradient />
        </div>
        <h1 id="templates-hero-title">
          <KalosTextReveal as="span" text="Template" by="char" />
        </h1>
        <KalosTextReveal
          text="开箱即用的响应式模板，更快地启动项目。这些模板从一开始就具备灵活性、可编辑性和生产就绪性。"
          by="char"
          delay={260}
          stagger={16}
        />
        <div className={styles.heroActions}>
          <Link href={templates[0].href} className={`${buttonVariants({ size: "lg" })} ${styles.heroButton}`}>
            全部模版
            <ArrowRight data-icon="inline-end" />
          </Link>
        </div>
      </section>
      <section className={styles.gallery} aria-label="模版">
        <p className={styles.lead}>浏览不同类型的模版页面，快速搭建您的应用。</p>
        <TemplateGallery />
      </section>
    </div>
  );
}
