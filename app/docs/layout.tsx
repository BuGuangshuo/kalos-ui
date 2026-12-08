"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { LibrarySidebar } from "@/components/library-sidebar";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const section = useSelectedLayoutSegment();
  return (
    <div className="workbench">
      <LibrarySidebar active={!section || section === "getting-started" ? "docs" : section} />
      {children}
    </div>
  );
}
