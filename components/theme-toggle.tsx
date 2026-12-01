"use client";

import type { ComponentProps } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ThemeToggleIcon } from "./theme-toggle-icon";
import { useThemeReveal } from "./use-theme-reveal";

export function ThemeToggle({ className, onClick, ...props }: ComponentProps<typeof Button>) {
  const { setTheme } = useTheme();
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
        void revealTheme(event.currentTarget, () => setTheme(next));
      }}
    >
      <ThemeToggleIcon />
    </Button>
  );
}
