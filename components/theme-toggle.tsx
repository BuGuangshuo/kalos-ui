"use client";

import { createContext, useContext, type ComponentProps } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ThemeToggleIcon } from "./theme-toggle-icon";
import { useThemeReveal } from "./use-theme-reveal";

export const PreviewThemeSetter = createContext<((theme: "light" | "dark") => void) | null>(null);

export function ThemeToggle({ className, onClick, ...props }: ComponentProps<typeof Button>) {
  const { setTheme } = useTheme();
  const setPreviewTheme = useContext(PreviewThemeSetter);
  const revealTheme = useThemeReveal();

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="切换深浅主题"
      className={cn("theme-toggle", className)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
        void revealTheme(event.currentTarget, () => (setPreviewTheme ?? setTheme)(next));
      }}
    >
      <ThemeToggleIcon />
    </Button>
  );
}
