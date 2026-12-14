"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import "./styles.css";

/* ─── spring physics ─────────────────────────────────────── */
interface SpringConfig { stiffness: number; damping: number; mass: number }
const SPRING_GLIDE: SpringConfig = { stiffness: 180, damping: 26, mass: 1 };
const SPRING_PRESS: SpringConfig = { stiffness: 300, damping: 28, mass: 1 };
const SPRING_BEND:  SpringConfig = { stiffness: 60,  damping: 14, mass: 1 };

class Spring {
  value: number; velocity = 0; target: number;
  constructor(public cfg: SpringConfig, initial: number) { this.value = initial; this.target = initial; }
  step(dt: number): boolean {
    const f = -this.cfg.stiffness * (this.value - this.target) - this.cfg.damping * this.velocity;
    this.velocity += (f / this.cfg.mass) * dt;
    this.value += this.velocity * dt;
    return Math.abs(this.value - this.target) > 0.001 || Math.abs(this.velocity) > 0.001;
  }
  set(v: number) { this.target = v; this.value = v; this.velocity = 0; }
}

/* ─── types ───────────────────────────────────────────────── */
export interface BeforeAfterSliderProps {
  before: ReactNode;
  after: ReactNode;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  showLabels?: boolean;
  hint?: boolean;
  disabled?: boolean;
  labels?: { label?: string; before?: string; after?: string; valueText?: (v: number) => string };
  className?: string;
  appearance?: "clean" | "classic";
}

/* ─── SVG paths ───────────────────────────────────────────── */
// The divider rides a quadratic curve whose control point sits past the middle,
// so the curve passes exactly through the divider x at half height. The peak
// trail sits at control/2, capped at 12% of frame height.
function dividerD(pos: number, control: number): string {
  const x = pos / 100;
  if (Math.abs(control) < 0.0005) return `M${x},0 L${x},1`;
  return `M${x},0 Q${x + control},0.5 ${x},1`;
}
function clipD(pos: number, control: number): string {
  const x = pos / 100;
  if (Math.abs(control) < 0.0005) return `M0,0 L${x},0 L${x},1 L0,1 Z`;
  return `M0,0 L${x},0 Q${x + control},0.5 ${x},1 L0,1 Z`;
}
const TRAIL_MAX = 0.12; // fraction of frame height
function maxControl(widthOverHeight: number) {
  // control point is in x bbox units; trail_max is in y fraction
  // Q(cx, 0.5) means at y=0.5 the curve deviates cx from straight
  // We want the visual pixel deviation ≤ TRAIL_MAX * height
  // deviation_px = cx * width; so cx_max = TRAIL_MAX * height / width
  return 2 * TRAIL_MAX / widthOverHeight;
}

/* ─── main component ──────────────────────────────────────── */
export function KalosBeforeAfterSlider({
  before,
  after,
  value: valueProp,
  defaultValue = 50,
  onValueChange,
  showLabels = true,
  hint = false,
  disabled = false,
  labels = {},
  className = "",
  appearance = "clean",
}: BeforeAfterSliderProps) {
  const uid = useId();
  const clipId = `kalos-bas-clip-${uid.replace(/:/g, "")}`;

  const isControlled = valueProp !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const position = isControlled ? valueProp! : internalValue;

  const frameRef  = useRef<HTMLDivElement>(null);
  const pathRef   = useRef<SVGPathElement>(null);
  const lineShadowRef = useRef<SVGPathElement>(null);
  const lineWhiteRef  = useRef<SVGPathElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const leftChevRef  = useRef<SVGSVGElement>(null);
  const rightChevRef = useRef<SVGSVGElement>(null);
  const rafRef    = useRef<number>(0);
  const hintRafRef = useRef<number>(0);

  // Springs
  const posSpring   = useRef(new Spring(SPRING_GLIDE, position));
  const scaleSpring = useRef(new Spring(SPRING_PRESS, 1));
  const bendSpring  = useRef(new Spring(SPRING_BEND, 0));

  // Drag state
  const dragging    = useRef(false);
  const moved = useRef(false);
  const dragStartX  = useRef(0);
  const dragStartPos = useRef(0);
  const pointerId   = useRef<number | null>(null);
  const lastPos     = useRef(position);
  const lastPosTime = useRef(0);
  const posVelocity = useRef(0); // px/s in percentage units

  // Hover/reduced-motion
  const hovered = useRef(false);
  const prefersReduced = useRef(false);
  useEffect(() => {
    prefersReduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  /* sync spring target when controlled */
  const setPosition = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(100, next));
    if (!isControlled) setInternalValue(clamped);
    onValueChange?.(clamped);
    return clamped;
  }, [isControlled, onValueChange]);

  /* animation loop */
  const startLoop = useCallback(() => {
    if (rafRef.current) return;
    let last = performance.now();
    function tick() {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const pSpring = posSpring.current;
      const sSpring = scaleSpring.current;
      const bSpring = bendSpring.current;

      const pActive = pSpring.step(dt);
      const sActive = sSpring.step(dt);
      const bActive = bSpring.step(dt);

      const posVal  = pSpring.value;
      const bendVal = bSpring.value;

      // Clip path and divider line share the same quadratic bezier
      if (pathRef.current) {
        pathRef.current.setAttribute("d", clipD(posVal, bendVal));
      }
      if (lineShadowRef.current) {
        lineShadowRef.current.setAttribute("d", dividerD(posVal, bendVal));
      }
      if (lineWhiteRef.current) {
        lineWhiteRef.current.setAttribute("d", dividerD(posVal, bendVal));
      }

      // Handle translates to actual position (not bend tip)
      if (handleRef.current) {
        (handleRef.current as HTMLElement).style.transform = `translateX(${posVal}cqw)`;
      }

      // Animated stroke width on drag
      const isDragging = dragging.current;
      const sw = isDragging ? (prefersReduced.current ? 2 : 2.5) : 2;
      const swShadow = sw + 1.5;
      if (lineWhiteRef.current)  lineWhiteRef.current.setAttribute("stroke-width", String(sw));
      if (lineShadowRef.current) lineShadowRef.current.setAttribute("stroke-width", String(swShadow));

      // Handle scale
      if (sliderRef.current) {
        (sliderRef.current as HTMLElement).style.transform = `translate(-50%, -50%) scale(${sSpring.value})`;
      }

      // Chevron spread
      const spread = isDragging ? 3 : (hovered.current ? 1.5 : 0);
      const finalSpread = prefersReduced.current ? 0 : spread;
      if (leftChevRef.current)  (leftChevRef.current as SVGSVGElement).style.transform = `translateX(${-finalSpread}px)`;
      if (rightChevRef.current) (rightChevRef.current as SVGSVGElement).style.transform = `translateX(${finalSpread}px)`;

      // Update label opacities via CSS var
      if (frameRef.current) {
        const p = pSpring.value;
        const beforeOpacity = p < 8 ? 0 : p < 22 ? (p - 8) / 14 : 1;
        const afterOpacity  = p > 92 ? 0 : p > 78 ? (92 - p) / 14 : 1;
        (frameRef.current as HTMLElement).style.setProperty("--bas-before-label-opacity", String(beforeOpacity));
        (frameRef.current as HTMLElement).style.setProperty("--bas-after-label-opacity", String(afterOpacity));
      }

      if (pActive || sActive || bActive) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
      }
    }
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  /* sync springs when position changes (controlled) */
  useLayoutEffect(() => {
    posSpring.current.target = position;
    startLoop();
  }, [position, startLoop]);

  /* hint animation on first scroll into view */
  useEffect(() => {
    if (!hint || prefersReduced.current || disabled) return;
    const el = frameRef.current;
    if (!el) return;
    let played = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || played) return;
      played = true;
      observer.disconnect();
      // Sweep ±10% over ~1.6s using keyframes
      const start = performance.now();
      const dur = 1600;
      const basePos = posSpring.current.target;
      function hintTick(now: number) {
        const t = Math.min((now - start) / dur, 1);
        // Ease: go left, come back, go right, settle
        let offset = 0;
        if (t < 0.25)      offset = -10 * Math.sin(t / 0.25 * Math.PI / 2);
        else if (t < 0.75) offset = 10 * Math.sin((t - 0.25) / 0.5 * Math.PI);
        else                offset = -10 * (1 - (t - 0.75) / 0.25) * Math.sin(Math.PI / 2);
        posSpring.current.target = Math.max(0, Math.min(100, basePos + offset));
        startLoop();
        if (t < 1) hintRafRef.current = requestAnimationFrame(hintTick);
        else { posSpring.current.target = basePos; startLoop(); }
      }
      hintRafRef.current = requestAnimationFrame(hintTick);
    }, { threshold: 0.6 });
    observer.observe(el);
    return () => { observer.disconnect(); cancelAnimationFrame(hintRafRef.current); };
  }, [hint, disabled, startLoop]);

  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  }, []);

  /* pointer down */
  const onPointerDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerId.current = e.pointerId;
    dragging.current = true;
    moved.current = false;
    dragStartX.current = e.clientX;
    dragStartPos.current = posSpring.current.value;
    lastPos.current = posSpring.current.value;
    lastPosTime.current = performance.now();
    posVelocity.current = 0;
    scaleSpring.current.target = 1.08;
    startLoop();
  }, [disabled, startLoop]);

  const onPointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current || e.pointerId !== pointerId.current) return;
    const frame = frameRef.current;
    if (!frame) return;
    const { width } = frame.getBoundingClientRect();
    if (!width) return;
    const dx = e.clientX - dragStartX.current;
    if (Math.abs(dx) > 2) moved.current = true;
    const dPct = (dx / width) * 100;
    const next = setPosition(dragStartPos.current + dPct);

    // Velocity for bend
    const now = performance.now();
    const dt = (now - lastPosTime.current) / 1000;
    if (dt > 0) posVelocity.current = (next - lastPos.current) / dt;
    lastPos.current = next;
    lastPosTime.current = now;

    posSpring.current.set(next);
    // Bend: ±250%/s drag velocity maps to full trail; expressed in the
    // bbox x-units the quadratic control point uses.
    if (!prefersReduced.current) {
      const frame = frameRef.current!;
      const rect = frame.getBoundingClientRect();
      const maxCtrl = rect.height && rect.width ? maxControl(rect.width / rect.height) : 0.3;
      const bendTarget = Math.max(-maxCtrl, Math.min(maxCtrl, (posVelocity.current / 250) * maxCtrl));
      bendSpring.current.target = bendTarget;
    }
    startLoop();
  }, [setPosition, startLoop]);

  const endDrag = useCallback(() => {
    if (!dragging.current) return;
    dragging.current = false;
    pointerId.current = null;
    bendSpring.current.target = 0;
    scaleSpring.current.target = hovered.current ? 1.04 : 1;
    startLoop();
  }, [startLoop]);

  const onPointerUp = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== pointerId.current && pointerId.current !== null) return;
    endDrag();
  }, [endDrag]);

  /* click to glide */
  const onPointerClick = useCallback((e: PointerEvent<HTMLDivElement>) => {
    // Browsers also fire click on release after dragging from off the divider.
    if (disabled || moved.current) return;
    const frame = frameRef.current;
    if (!frame) return;
    const { left, width } = frame.getBoundingClientRect();
    const pct = ((e.clientX - left) / width) * 100;
    const clamped = setPosition(Math.max(0, Math.min(100, pct)));
    posSpring.current.target = clamped;
    startLoop();
  }, [disabled, setPosition, startLoop]);

  /* keyboard */
  const onKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    let delta = 0;
    if (e.key === "ArrowLeft")  delta = e.shiftKey ? -10 : -1;
    if (e.key === "ArrowRight") delta = e.shiftKey ?  10 :  1;
    if (e.key === "PageUp")     delta = -10;
    if (e.key === "PageDown")   delta =  10;
    if (e.key === "Home")       delta = -100;
    if (e.key === "End")        delta =  100;
    if (!delta) return;
    e.preventDefault();
    const next = setPosition(posSpring.current.target + delta);
    posSpring.current.target = next;
    startLoop();
  }, [disabled, setPosition, startLoop]);

  /* hover */
  const onMouseEnter = useCallback(() => {
    if (disabled) return;
    hovered.current = true;
    if (!dragging.current) scaleSpring.current.target = 1.04;
    startLoop();
  }, [disabled, startLoop]);
  const onMouseLeave = useCallback(() => {
    hovered.current = false;
    if (!dragging.current) scaleSpring.current.target = 1;
    startLoop();
  }, [startLoop]);

  const prevLabel   = labels.before ?? "Before";
  const afterLabel  = labels.after  ?? "After";
  const ariaLabel   = labels.label  ?? "Before and after comparison";
  const valueText   = labels.valueText ?? ((v: number) => `${Math.round(v)}% before`);

  return (
    <div
      ref={frameRef}
      className={`kalos-bas kalos-bas--${appearance}${disabled ? " kalos-bas--disabled" : ""}${className ? " " + className : ""}`}
      style={{
        "--bas-pos": `${position}%`,
        "--bas-before-label-opacity": "1",
        "--bas-after-label-opacity": "1",
      } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onClick={onPointerClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onDragStart={(e) => e.preventDefault()}
    >
      {/* Hidden SVG clipPath definition */}
      <svg className="kalos-bas__clip-defs" aria-hidden="true">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path ref={pathRef} d={clipD(position, 0)} />
          </clipPath>
        </defs>
      </svg>

      {/* After layer (bottom) */}
      <div className="kalos-bas__layer kalos-bas__layer--after">{after}</div>

      {/* Before layer (top, clipped) */}
      <div
        className="kalos-bas__layer kalos-bas__layer--before"
        style={{ clipPath: `url(#${clipId})` }}
      >
        {before}
      </div>

      {/* Label chips */}
      {showLabels && (
        <div className="kalos-bas__labels" aria-hidden="true">
          <span className="kalos-bas__label kalos-bas__label--before">{prevLabel}</span>
          <span className="kalos-bas__label kalos-bas__label--after">{afterLabel}</span>
        </div>
      )}

      {/* Divider line — full-frame SVG so the curve can bow left/right */}
      <svg
        className="kalos-bas__line"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          ref={lineShadowRef}
          d={dividerD(position, 0)}
          stroke="rgba(0,0,0,0.14)"
          strokeWidth="3.5"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="butt"
          fill="none"
        />
        <path
          ref={lineWhiteRef}
          d={dividerD(position, 0)}
          stroke="white"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="butt"
          fill="none"
        />
      </svg>

      {/* Handle track */}
      <div
        ref={handleRef}
        className="kalos-bas__handle-track"
        style={{ transform: `translateX(${position}cqw)` } as CSSProperties}
      >
        <div
          ref={sliderRef}
          className="kalos-bas__handle"
          role="slider"
          tabIndex={disabled ? undefined : 0}
          aria-label={ariaLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          aria-valuetext={valueText(Math.round(position))}
          aria-disabled={disabled || undefined}
          onKeyDown={onKeyDown}
          onFocus={() => { scaleSpring.current.target = 1.04; startLoop(); }}
          onBlur={() => { if (!dragging.current) { scaleSpring.current.target = 1; startLoop(); } }}
          style={{ transform: "translate(-50%, -50%) scale(1)" } as CSSProperties}
        >
          {/* Left chevron */}
          <svg
            ref={leftChevRef}
            className="kalos-bas__chevron"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          {/* Right chevron */}
          <svg
            ref={rightChevRef}
            className="kalos-bas__chevron"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ─── preview wrapper (used by block-previews.ts) ───────────── */

// Sample photo pairs using public domain images from Unsplash/picsum
const BEFORE_SRC = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80&sat=-100";
const AFTER_SRC  = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80";

export function KalosBeforeAfterSliderPreview({ appearance = "clean" }: Pick<BeforeAfterSliderProps, "appearance">) {
  return (
    <div className="kalos-bas-preview">
      <div className="kalos-bas-preview__inner">
        <div className="kalos-bas-preview__slider">
          <KalosBeforeAfterSlider
            appearance={appearance}
            defaultValue={45}
            labels={{ before: "原图", after: "修图后", label: "修图前后对比" }}
            before={
              // eslint-disable-next-line @next/next/no-img-element
              <img src={BEFORE_SRC} alt="修图前" draggable={false} />
            }
            after={
              // eslint-disable-next-line @next/next/no-img-element
              <img src={AFTER_SRC} alt="修图后" draggable={false} />
            }
          />
        </div>
      </div>
    </div>
  );
}
