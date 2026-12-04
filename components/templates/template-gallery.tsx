import Link from "next/link";
import { ArrowRight, Bot, LayoutDashboard } from "lucide-react";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { featuredTemplates } from "@/lib/templates";
import styles from "./template-gallery.module.css";

const categoryCards: Record<string, { name: string; label: string; icon: typeof Bot; description: string }> = {
  仪表盘: {
    name: "Dashboard",
    label: "仪表盘",
    icon: LayoutDashboard,
    description: "侧边导航、指标卡片、趋势图表与排行榜，围绕数据分析与后台管理场景组织。加载和空数据状态齐全，浅色与深色主题随时切换。",
  },
  "AI Chat": {
    name: "AI Chat",
    label: "AI 对话",
    icon: Bot,
    description: "从输入框或快捷操作开口，对话在左侧会话列表里延续，生成的文档与表格则在右侧工作区展开。适合搭建智能助手、问答和内容生成类产品。",
  },
};

export function TemplateGallery() {
  return (
    <ul className={styles.list}>
      {featuredTemplates.map((template) => {
        const card = categoryCards[template.category];
        const Icon = card.icon;
        return (
          <li key={template.href} className={styles.card}>
            <div className={styles.body}>
              <div className={styles.meta}>
                <span className={styles.icon}><Icon aria-hidden /></span>
                <div>
                  <h3>{card.name}</h3>
                  <span>{card.label}</span>
                </div>
              </div>
              <p>{card.description}</p>
              <Link
                href={template.href}
                className={`${buttonVariants()} ${styles.action}`}
                aria-label={`查看 ${card.name} 模版`}
              >
                查看模版
                <ArrowRight data-icon="inline-end" />
              </Link>
            </div>
            <Link
              href={template.href}
              tabIndex={-1}
              aria-hidden
              className={styles.shot}
              style={{
                "--thumbnail-light": `url("/templates/${template.slug}-light.webp")`,
                "--thumbnail-dark": `url("/templates/${template.slug}-dark.webp")`,
              } as CSSProperties}
            />
          </li>
        );
      })}
    </ul>
  );
}
