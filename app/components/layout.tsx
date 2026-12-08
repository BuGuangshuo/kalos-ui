"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { LibrarySidebar } from "@/components/library-sidebar";

export default function ComponentsLayout({ children }: { children: React.ReactNode }) {
  const slug = useSelectedLayoutSegment();
  if (!slug || slug === "type") return children;

  return (
    <div className="workbench component-workbench">
      <LibrarySidebar active={slug} />
      <div className="component-docs-panel">{children}</div>
    </div>
  );
}
