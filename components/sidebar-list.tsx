"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

export function SidebarList({ children }: { children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = list.current!;
    const align = () => {
      const row = node.querySelector<HTMLElement>("a[href][aria-current]:not(.sidebar-type)");
      if (!row || !row.offsetHeight) {
        node.removeAttribute("data-positioned");
        return;
      }
      const root = node.getBoundingClientRect();
      const rect = row.getBoundingClientRect();
      node.style.setProperty("--row-top", `${rect.top - root.top}px`);
      node.style.setProperty("--row-left", `${rect.left - root.left}px`);
      node.style.setProperty("--row-width", `${rect.width}px`);
      node.style.setProperty("--row-height", `${rect.height}px`);
      if (!node.hasAttribute("data-positioned")) {
        // Commit the first position before enabling transitions.
        void getComputedStyle(node, "::before").top;
        node.setAttribute("data-positioned", "");
      }
    };
    align();
    const changes = new MutationObserver(align);
    changes.observe(node, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-current"] });
    const resize = new ResizeObserver(align);
    resize.observe(node);
    return () => {
      changes.disconnect();
      resize.disconnect();
    };
  }, []);
  return <div ref={list} className="sidebar-list sidebar-highlight">{children}</div>;
}
