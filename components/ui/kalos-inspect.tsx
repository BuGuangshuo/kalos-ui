"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PropsWithChildren } from "react";
import { styleHref, styleText } from "@/components/ui/kalos-inspect-styles";

export type InspectProps = {
  playing?: boolean;
  hold?: number;
  delay?: number;
  mirror?: boolean;
  flat?: boolean;
  className?: string;
  style?: CSSProperties;
};

type Row = { label: string; x: number; y: number; width: number; height: number; cardTop: number; cardLeft: number; cardHeight: number };

function measureRows(root: HTMLElement) {
  // Offset coordinates stay in the card's local plane under perspective and zoom.
  return Array.from(root.querySelectorAll<HTMLElement>("[data-inspect-row]"), el => {
    let x = 0, y = 0;
    const card = el.closest<HTMLElement>("[data-inspect-card]")!;
    let cardLeft = 0, cardTop = 0;
    for (let node: HTMLElement | null = el; node && node !== root; node = node.offsetParent as HTMLElement | null) {
      if (node === card) {
        cardLeft = x;
        cardTop = y;
      }
      x += node.offsetLeft;
      y += node.offsetTop;
    }
    return {
      label: el.dataset.inspectRow!, x, y, width: el.offsetWidth, height: el.offsetHeight,
      cardLeft: x - cardLeft, cardTop: y - cardTop, cardHeight: card.offsetHeight,
    };
  });
}

function Marks({ row, mirror }: { row: Row; mirror: boolean }) {
  const { x, y, width, height, label, cardLeft, cardTop, cardHeight } = row;
  const anchor = x + width - (mirror ? 74 : 50);
  const guide = mirror ? x + width : x;
  const bottom = y + height + 10;
  return (
    <>
      <span className="kin-frame" style={{ left: cardLeft, top: y - 10, height: height + 20 }}>
        <span className="kin-box" />
        <span className="kin-label">
          <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="1" y="1" width="8" height="3" rx=".7"/><rect x="1" y="6" width="5" height="3" rx=".7"/>
          </svg>{label}
        </span>
        {["tl", "tr", "br", "bl"].map(corner => <span key={corner} className={`kin-handle kin-${corner}`} />)}
        <span className="kin-pad" style={{ left: anchor - cardLeft }}>10</span>
        <span className="kin-side">10</span>
      </span>
      <span className="kin-guide" style={{ left: guide, top: cardTop, height: cardHeight }} />
      {label !== "Meta" && label !== "Footer" && <span className="kin-zero" style={{ left: cardLeft + (mirror ? 308 : -1.5), top: bottom + 5.5 }}>0</span>}
      <svg className="kin-pointer" style={{ left: anchor + 4, top: bottom - 20 }} viewBox="0 0 18 18">
        <path fill="white" stroke="#171717" strokeWidth="1.1" strokeLinejoin="round" d="M5.6 9V3a1.35 1.35 0 0 1 2.7 0v4.1a1.4 1.4 0 0 1 2.6.4 1.4 1.4 0 0 1 2.6.7 1.35 1.35 0 0 1 2.5.9c0 4.9-1.9 7-5.8 7-2.5 0-4-.7-5.6-2.7L1.7 10a1.4 1.4 0 0 1 2-1.9l1.9 1.6Z"/>
      </svg>
      <span className="kin-size" style={{ left: mirror ? anchor + 5 : anchor, top: bottom + 7 }}>W Fill <b>{width}px</b></span>
    </>
  );
}

export function InspectScene({
  children, playing = true, hold = 1600, delay = 600, mirror = false, flat, className = "", style,
}: PropsWithChildren<InspectProps>) {
  const root = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  useLayoutEffect(() => {
    const scene = root.current!;
    const measure = () => setRows(measureRows(scene));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scene);
    scene.querySelectorAll("[data-inspect-row], [data-inspect-card]").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [children]);

  useEffect(() => {
    if (!playing || !rows.length) return;
    let timer: ReturnType<typeof setTimeout>;
    function show() {
      setVisible(true);
      timer = setTimeout(() => {
        setVisible(false);
        timer = setTimeout(() => {
          setIndex(i => (i + 1) % rows.length);
          timer = setTimeout(show, 40);
        }, 280);
      }, Math.max(0, hold) + 580);
    }
    timer = setTimeout(() => {
      setIndex(0);
      show();
    }, delay);
    return () => clearTimeout(timer);
  }, [playing, delay, hold, rows.length]);

  const row = rows[playing ? index : 0];
  return (
    <div aria-hidden="true" className={`kalos-inspect ${className}`} style={style} data-mirror={mirror} data-flat={flat} data-playing={playing} data-show={!playing || visible}>
      <style href={styleHref} precedence="kalos">{styleText}</style>
      <div className="kin-mask">
        <div className="kin-plane">
          <div ref={root} className="kin-main">
            {children}
            {row && <Marks row={row} mirror={mirror} />}
          </div>
        </div>
      </div>
    </div>
  );
}
