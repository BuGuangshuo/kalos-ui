import Link from "next/link";
import { ArrowRight, Bot, LayoutDashboard } from "lucide-react";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { featuredTemplates } from "@/lib/templates";
import styles from "./template-gallery.module.css";

const categoryCards: Record<string, { name: string; label: string; icon: typeof Bot; description: string }> = {
  Dashboard: {
    name: "Dashboard",
    label: "仪表盘",
    icon: LayoutDashboard,
    description: "提供从整体概览到详细列表的多种布局。可用卡片突出关键信息，用图表对比变化趋势，也可以在表格中筛选、排序和编辑数据。",
  },
  Agent: {
    name: "Agent",
    label: "智能体",
    icon: Bot,
    description: "涵盖对话、流程编排和多智能体协作等交互方式。可以在对话中提出需求、跟进任务，也可以在画布上连接各个步骤，查看执行进度与结果。",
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
