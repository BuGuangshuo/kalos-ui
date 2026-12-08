"use client";

import { useSelectedLayoutSegments } from "next/navigation";
import { TemplateSidebar } from "@/components/templates/template-sidebar";

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  const segments = useSelectedLayoutSegments();
  if (segments.length !== 1) return children;

  return (
    <div className="workbench">
      <TemplateSidebar active={segments[0]} />
      {children}
    </div>
  );
}
