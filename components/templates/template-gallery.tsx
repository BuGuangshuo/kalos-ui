import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { featuredTemplates } from "@/lib/templates";
import styles from "./template-gallery.module.css";

const categoryCards: Record<string, { name: string; label: string; description: string }> = {
  Sidebar: {
    name: "Sidebar",
    label: "侧边栏",
    description: "不同类型产品下的侧边栏布局，帮助用户快速访问主要功能和内容。可用于管理后台、个人中心、知识库等场景。",
  },
  "Landing Page": {
    name: "Landing Page",
    label: "落地页",
    description:
      "提供不同行业下的官方网站、产品介绍页面等等可直接商用的落地页。介绍产品或服务的核心优势，通过功能展示和应用案例帮助访客了解细节，引导他们注册、试用或预约咨询。",
  },
  Dashboard: {
    name: "Dashboard",
    label: "仪表盘",
    description:
      "提供从整体概览到详细列表的多种布局。可用卡片突出关键信息，用图表对比变化趋势，也可以在表格中筛选、排序和编辑数据。",
  },
  Agent: {
    name: "Agent",
    label: "智能体",
    description:
      "涵盖对话、流程编排和多智能体协作等交互方式。可以在对话中提出需求、跟进任务，也可以在画布上连接各个步骤，查看执行进度与结果。",
  },
};

export function TemplateGallery() {
  return (
    <ul className={styles.list}>
      {featuredTemplates.map((template) => {
        const card = categoryCards[template.category];
        return (
          <li key={template.href} className={styles.card}>
            <div className={styles.body}>
              <div className={styles.meta}>
                <h3>{card.name}</h3>
                <span>{card.label}</span>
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
              data-template={template.slug}
              style={
                {
                  "--thumbnail-light": `url("/templates/${template.slug}-${template.fixedTheme ?? "light"}.webp")`,
                  "--thumbnail-dark": `url("/templates/${template.slug}-${template.fixedTheme ?? "dark"}.webp")`,
                } as CSSProperties
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
