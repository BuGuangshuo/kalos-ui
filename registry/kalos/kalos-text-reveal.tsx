"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { styleHref, styleText } from "@/components/ui/kalos-text-reveal-styles";

export type KalosTextRevealProps = {
  text: string;
  as?: "p" | "h1" | "h2" | "h3" | "span";
  by?: "word" | "char";
  delay?: number;
  stagger?: number;
  duration?: number;
  once?: boolean;
  className?: string;
  style?: CSSProperties;
};

const characters = typeof Intl.Segmenter === "function" ? new Intl.Segmenter() : null;

export function KalosTextReveal({
  text, as: Tag = "p", by = "word", delay = 0, stagger = 40, duration = 700,
  once = true, className = "", style,
}: KalosTextRevealProps) {
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      element.dataset.reveal = "playing";
      return;
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        element.dataset.reveal = entry.isIntersecting ? "playing" : "waiting";
        if (once && entry.isIntersecting) {
          observer.disconnect();
          break;
        }
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [Tag, once]);

  let index = 0;
  const pieces = text.split(/(\s+)/).map((word, position) => {
    if (!word.trim()) return word;
    const parts = by === "word" ? [word] : characters
      ? Array.from(characters.segment(word), part => part.segment)
      : Array.from(word);
    return (
      <span className="ktr-word" key={position}>
        {parts.map(part => {
          const order = index++;
          return (
            <span key={order} className="ktr-piece" style={{ animationDelay: `${delay + stagger * order}ms` }}>
              {part}
            </span>
          );
        })}
      </span>
    );
  });

  return (
    <Tag ref={node => { root.current = node; }} data-reveal="waiting" className={`kalos-text-reveal ${className}`} style={{ "--ktr-duration": `${duration}ms`, ...style } as CSSProperties}>
      <style href={styleHref} precedence="default">{styleText}</style>
      <span className="ktr-readable">{text}</span>
      <span aria-hidden="true" key={by + text}>{pieces}</span>
    </Tag>
  );
}
