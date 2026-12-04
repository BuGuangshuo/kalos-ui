"use client";

import Link from "next/link";
import { useNavigationHighlight } from "@/components/navigation-highlight";
import { slidingHighlightClasses } from "@/components/ui/kalos-highlight";
import { templates } from "@/lib/templates";
import { cn } from "@/lib/utils";

const categories = [...new Set(templates.map((template) => template.category))];

export function TemplateSidebar({ active }: { active: string }) {
  const { highlight, ...pointerHandlers } = useNavigationHighlight("a[href]");
  return (
    <aside className="library-sidebar">
      <nav className="sidebar-navigation" aria-label="模版导航">
        <div ref={highlight} className={cn(slidingHighlightClasses, "navigation-highlight sidebar-list")} {...pointerHandlers}>
          <Link className="sidebar-overview" href="/templates">
            模版首页 <span>{templates.length}</span>
          </Link>
          {categories.map((category) => (
            <div className="sidebar-group" key={category}>
              <span>{category}</span>
              {templates.filter((template) => template.category === category).map((template) => (
                <Link key={template.slug} href={template.href} aria-current={active === template.slug ? "page" : undefined}>
                  <span>{template.english}</span>
                  <small title={template.title}>{template.title}</small>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </nav>
    </aside>
  );
}
