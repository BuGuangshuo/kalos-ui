"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { isPreviewMode, type TemplatePreviewMode } from "@/lib/template-preview-modes";
import { TemplateModeContext } from "./template-mode-context";
import { TemplateModePicker } from "./template-mode-picker";

const subscribeFrame = () => () => {};
const isStandalone = () => window.parent === window;
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function TemplatePreviewHost({ modes, floatingPreview, children }: { modes: readonly TemplatePreviewMode[]; floatingPreview?: boolean; children: ReactNode }) {
  const hydrated = useSyncExternalStore(subscribeFrame, clientSnapshot, serverSnapshot);
  const defaultView = { mode: modes[0], replay: 0 };
  const [view, setView] = useState<{ mode: TemplatePreviewMode; replay: number }>(() => {
    const initial = typeof window !== "undefined" && isStandalone() && new URLSearchParams(window.location.hash.slice(1)).get("state");
    return isPreviewMode(initial, modes) ? { mode: initial, replay: 0 } : defaultView;
  });

  const select = useCallback((mode: TemplatePreviewMode) => {
    setView(previous => previous.mode === mode ? previous : { mode, replay: previous.replay + Number(mode === modes[0]) });
  }, [modes]);

  useEffect(() => {
    if (isStandalone()) return;
    function receive(event: MessageEvent) {
      if (event.source !== window.parent || event.origin !== window.location.origin) return;
      if (event.data?.type === "kalos-template-mode" && isPreviewMode(event.data.mode, modes)) select(event.data.mode);
    }
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: "kalos-template-ready" }, window.location.origin);
    return () => window.removeEventListener("message", receive);
  }, [modes, select]);

  // Hydrate with the server's default view before applying the fullscreen link's state.
  return <TemplateModeContext.Provider value={hydrated ? view : defaultView}>
    {children}
    {hydrated && (floatingPreview || isStandalone()) && <TemplateModePicker mode={view.mode} modes={modes} onChange={mode => {
      select(mode);
      if (!isStandalone()) window.parent.postMessage({ type: "kalos-template-mode-changed", mode }, window.location.origin);
    }} floating />}
  </TemplateModeContext.Provider>;
}
