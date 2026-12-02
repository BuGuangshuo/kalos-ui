"use client";

import { createContext, useContext } from "react";
import type { TemplatePreviewMode } from "@/lib/template-preview-modes";

export const TemplateModeContext = createContext<{ mode: TemplatePreviewMode; replay: number }>({
  mode: "data",
  replay: 0,
});

export function useTemplateMode() {
  return useContext(TemplateModeContext);
}
