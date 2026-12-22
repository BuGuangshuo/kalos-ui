"use client";

import Link from "next/link";
import { SidebarList } from "@/components/sidebar-list";
import { templates } from "@/lib/templates";

const categories = [...new Set(templates.map((template) => template.category))].map(category => ({
  category,
  items: templates
    .filter(template => template.category === category)
    .map(template => ({ ...template, label: template.english.split("/").pop()! }))
    .sort((a, b) => a.label.localeCompare(b.label, "en", { caseFirst: "upper" })),
}));

export function TemplateSidebar({ active }: { active: string }) {
  return (
    <aside className="library-sidebar">
      <nav className="sidebar-navigation" aria-label="模版导航">
        <SidebarList>
          {categories.map(({ category, items }) => (
            <div className="sidebar-group" key={category}>
              <span>{category}</span>
              {items.map((template) => (
                <Link key={template.slug} href={template.href} aria-current={active === template.slug ? "page" : undefined}>
                  <span>{template.label}</span>
                  <small title={template.title}>{template.title}</small>
                </Link>
              ))}
            </div>
          ))}
        </SidebarList>
      </nav>
    </aside>
  );
}
