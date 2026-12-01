"use client";

import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";

const revealDuration = 650;
const revealEasing = "cubic-bezier(0.65, 0, 0.35, 1)";

export function useThemeReveal() {
  const activeTransition = useRef<ViewTransition | null>(null);
  const themeRequest = useRef(0);

  useEffect(() => () => {
    themeRequest.current += 1;
    if (activeTransition.current) {
      activeTransition.current.skipTransition();
      activeTransition.current = null;
      document.documentElement.classList.remove("theme-transition");
    }
  }, []);

  return async function revealTheme(origin: Element, applyTheme: () => void) {
    const request = ++themeRequest.current;
    activeTransition.current?.skipTransition();
    activeTransition.current = null;

    const root = document.documentElement;
    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      root.classList.remove("theme-transition");
      applyTheme();
      return;
    }

    const rect = origin.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    // Reveal the new theme from the toggle, matching movin.design's timing.
    root.classList.add("theme-transition");
    try {
      const transition = document.startViewTransition(() => {
        if (request === themeRequest.current) {
          flushSync(applyTheme);
        }
      });
      activeTransition.current = transition;
      const finished = transition.finished.catch(() => {});
      await transition.ready;
      if (request !== themeRequest.current) return;

      const reveal = root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: revealDuration,
          easing: revealEasing,
          pseudoElement: "::view-transition-new(root)",
        },
      );
      await reveal.finished;
      await finished;
    } catch {
      // Interrupted or unsupported transitions still complete the theme change.
      if (request === themeRequest.current) {
        activeTransition.current?.skipTransition();
        applyTheme();
      }
    } finally {
      if (request === themeRequest.current) {
        root.classList.remove("theme-transition");
        activeTransition.current = null;
      }
    }
  };
}
