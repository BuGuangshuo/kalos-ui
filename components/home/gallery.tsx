"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import { libraryItems, typeHref } from "@/components/library-items";
import "./gallery.css";

const Preview = dynamic(() => import("./gallery-preview").then((m) => m.GalleryPreview), { ssr: false });
const components = libraryItems.filter((item) => item.type === "Components");
const first = [
  "file-diff",
  "table",
  "spinner",
  "command-menu",
  "color-picker",
  "date-range-picker",
  "date-picker",
  "avatar-stack",
  "dialog",
  "file-tree",
  "badge",
  "progress",
  "combobox",
  "tooltip",
  "otp-input",
  "segmented-control",
  "number-input",
  "empty-state",
  "text-area",
  "notification",
].map((name) => "kalos-" + name);
const second = ["kalos-accordion", "kalos-alert-dialog", "kalos-select"];
const bySlug = new Map<string, (typeof components)[number]>(components.map((item) => [item.slug, item]));
const ordered = (slugs: string[]) => slugs.map((slug) => bySlug.get(slug)!);
const rows = [
  ordered(first),
  [...ordered(second), ...components.filter((item) => !first.includes(item.slug) && !second.includes(item.slug))],
];

// Keep a tabbed link inside the unmasked area without scrolling the page horizontally.
function revealLink(event: FocusEvent<HTMLDivElement>) {
  const track = event.currentTarget;
  if (!event.target.matches(":focus-visible")) return;
  const viewport = track.parentElement!.getBoundingClientRect();
  track.style.removeProperty("translate");
  const card = event.target.getBoundingClientRect();
  if (card.left >= viewport.left + viewport.width * 0.08 && card.right <= viewport.right - viewport.width * 0.08)
    return;
  const animation = track.getAnimations()[0];
  if (!animation?.effect) return;
  const { duration, direction } = animation.effect.getTiming();
  const center = card.x - track.getBoundingClientRect().x + (card.width - viewport.width) / 2;
  if (center < 0) track.style.translate = String(-center) + "px";
  const fraction = Math.max(0, center) / (track.offsetWidth / 2);
  animation.currentTime =
    direction === "reverse"
      ? Math.min(Number(duration) - 1, Number(duration) * (1 - fraction))
      : Number(duration) * fraction;
}

function GalleryRow({
  items,
  playing,
  reverse = false,
}: {
  playing: boolean;
  items: typeof components;
  reverse?: boolean;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const viewport = row.current!;
    const observer = new IntersectionObserver(
      (entries) => {
        setVisible((previous) => {
          const next = new Set(previous);
          for (const entry of entries) {
            const key = (entry.target as HTMLElement).dataset.preview!;
            if (entry.isIntersecting) next.add(key);
            else next.delete(key);
          }
          return next;
        });
      },
      { root: viewport, rootMargin: "0px 100px" },
    );
    viewport.querySelectorAll("[data-preview]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="kg-row" ref={row}>
      <div
        className="kg-track"
        data-reverse={reverse}
        onFocus={revealLink}
        onBlur={(event) => event.currentTarget.style.removeProperty("translate")}
      >
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-hidden={copy || undefined}>
            {items.map(({ slug, english, title }) => {
              const key = slug + copy;
              return (
                <li key={slug} data-preview={key}>
                  <div className="kg-tile" inert>
                    {playing && visible.has(key) && <Preview slug={slug} />}
                  </div>
                  <Link
                    href={`/components/${slug}`}
                    prefetch={false}
                    tabIndex={copy ? -1 : 0}
                    aria-label={english + " " + title}
                  />
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function ComponentGallery() {
  const section = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setEntered(true);
      setPlaying(entry.isIntersecting);
    });
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <section
      id="components-gallery"
      className="kg"
      aria-labelledby="kg-title"
      ref={section}
      data-entered={entered}
      data-playing={playing}
    >
      <header lang="en">
        <h2 id="kg-title">丰富精美的基础组件</h2>
        <Link href={typeHref("Components")} aria-label="浏览全部基础组件">
          浏览全部
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5 12h13.5M13 6q6 4.5 6 6t-6 6" />
          </svg>
        </Link>
      </header>
      <div className="kg-rows">
        {entered &&
          rows.map((items, index) => <GalleryRow key={index} items={items} playing={playing} reverse={index === 1} />)}
      </div>
    </section>
  );
}
