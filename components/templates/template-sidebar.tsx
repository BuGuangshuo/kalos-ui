"use client";

import Link from "next/link";
import { SidebarList } from "@/components/sidebar-list";
import { templates } from "@/lib/templates";

const categories = [...new Set(templates.map((template) => template.category))];

export function TemplateSidebar({ active }: { active: string }) {
  return (
    <aside className="library-sidebar">
      <nav className="sidebar-navigation" aria-label="模版导航">
        <SidebarList>
          {categories.map((category) => (
            <div className="sidebar-group" key={category}>
              <span>{category}</span>
              {templates.filter((template) => template.category === category).map((template) => (
                <Link key={template.slug} href={template.href} aria-current={active === template.slug ? "page" : undefined}>
                  <span>{template.english.split("/").pop()}</span>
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
