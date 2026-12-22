"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarList } from "@/components/sidebar-list";
import { visualGroups } from "@/lib/visuals";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "./visuals.css";

export default function VisualsLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="workbench component-workbench">
      <aside className="library-sidebar">
        <nav className="sidebar-navigation" aria-label="视觉导航">
          <SidebarList>
            {visualGroups.map(({ label, items }) => (
              <div className="sidebar-group" key={label}>
                <span>{label}</span>
                {items.map(item => (
                  <Link key={item.slug} href={item.href} aria-current={path === item.href ? "page" : undefined}>
                    <span>{item.english}</span><small>{item.title}</small>
                  </Link>
                ))}
              </div>
            ))}
          </SidebarList>
        </nav>
      </aside>
      <div className="component-docs-panel">{children}</div>
    </div>
  );
}
