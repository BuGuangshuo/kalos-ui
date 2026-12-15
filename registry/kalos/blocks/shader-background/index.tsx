"use client";

import {
  useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore,
  type ComponentType,
} from "react";
import {
  ColorPanels, Dithering, DotGrid, DotOrbit, GodRays, GrainGradient,
  MeshGradient, Metaballs, NeuroNoise, PerlinNoise, PulsingBorder,
  SimplexNoise, SmokeRing, Spiral, StaticMeshGradient, StaticRadialGradient,
  Swirl, Voronoi, Warp, Water, Waves,
} from "@paper-design/shaders-react";
import { cn } from "cn";
import "./styles.css";

// ── Types ──────────────────────────────────────────────────────────────────

export type ShaderVariant =
  | "mesh-gradient" | "grain-gradient" | "dot-grid" | "dot-orbit"
  | "warp" | "waves" | "water" | "voronoi" | "swirl" | "smoke-ring"
  | "static-radial-gradient" | "neuro-noise" | "metaballs" | "god-rays"
  | "spiral" | "dithering" | "pulsing-border" | "color-panels"
  | "static-mesh-gradient" | "simplex-noise" | "perlin-noise";

export interface KalosShaderBackgroundProps {
  variant: ShaderVariant;
  speed?: number;
  className?: string;
  [key: string]: unknown;
}

type VariantEntry = { id: ShaderVariant; label: string; props: Record<string, unknown> };

// ── Variant definitions ────────────────────────────────────────────────────

const AUTOPLAY_MS = 2400;
const STATIC_VARIANTS = new Set<ShaderVariant>(["dot-grid", "waves", "static-radial-gradient", "static-mesh-gradient"]);

export const SHADER_VARIANTS: VariantEntry[] = [
  { id: "mesh-gradient",          label: "Mesh Gradient",    props: { colors: ["#e0eaff","#241d9a","#f75092","#9f50d3"], distortion: 0.8, swirl: 0.3, speed: 0.4 } },
  { id: "grain-gradient",         label: "Grain Gradient",   props: { colors: ["#7300ff","#eba8ff","#00bfff","#2a00ff"], colorBack: "#000000", softness: 0.6, speed: 0.5 } },
  { id: "dot-grid",               label: "Dot Grid",         props: { colorBack: "#000000", colorFill: "#ffffff", colorStroke: "#ffaa00" } },
  { id: "dot-orbit",              label: "Dot Orbit",        props: { colors: ["#ffc96b","#ff6200","#ff2f00"], colorBack: "#000000", speed: 0.5 } },
  { id: "warp",                   label: "Warp",             props: { colors: ["#121212","#9470ff","#121212","#8838ff"], speed: 0.5 } },
  { id: "waves",                  label: "Waves",            props: { colorFront: "#ffbb00", colorBack: "#000000" } },
  { id: "water",                  label: "Water",            props: { colorBack: "#909090", colorHighlight: "#ffffff", speed: 0.5 } },
  { id: "voronoi",                label: "Voronoi",          props: { colors: ["#ff8247","#ffe53d"], speed: 0.5 } },
  { id: "swirl",                  label: "Swirl",            props: { colorBack: "#180018", colors: ["#ffd1d1","#ff8a8a","#660000"], speed: 0.5 } },
  { id: "smoke-ring",             label: "Smoke Ring",       props: { colorBack: "#000000", colors: ["#ffffff"], speed: 0.5 } },
  { id: "static-radial-gradient", label: "Radial Gradient",  props: { colorBack: "#000000", colors: ["#00bbff","#00ffe1","#ffffff"] } },
  { id: "neuro-noise",            label: "Neuro Noise",      props: { colorFront: "#ffffff", colorMid: "#47a6ff", colorBack: "#000000", speed: 0.5 } },
  { id: "metaballs",              label: "Metaballs",         props: { colors: ["#ff5cf4","#4d9eff","#000000"], colorBack: "#000000", speed: 0.5 } },
  { id: "god-rays",               label: "God Rays",          props: { colors: ["#ffcc66","#ff6a00"], colorBack: "#000000", speed: 0.5 } },
  { id: "spiral",                 label: "Spiral",             props: { colors: ["#7a5cff","#ff5ca6","#000000"], speed: 0.5 } },
  { id: "dithering",              label: "Dithering",         props: { colorBack: "#000000", colorFront: "#00ff9d", speed: 0.5 } },
  { id: "pulsing-border",         label: "Pulsing Border",    props: { colors: ["#00e5ff","#7000ff","#ff00c8"], colorBack: "#000000", speed: 0.5 } },
  { id: "color-panels",           label: "Color Panels",      props: { colors: ["#ff3d68","#ffb800","#3d7aff","#00ffb2"], speed: 0.5 } },
  { id: "static-mesh-gradient",   label: "Static Mesh",       props: { colors: ["#ff8a3d","#ff3d9a","#3d5aff","#0a0a0a"] } },
  { id: "simplex-noise",          label: "Simplex Noise",     props: { colors: ["#ff6ec7","#6ec7ff","#000000"], speed: 0.5 } },
  { id: "perlin-noise",           label: "Perlin Noise",      props: { colorFront: "#00ffd5", colorBack: "#000000", speed: 0.5 } },
];

// ── Variant → shader component lookup ──────────────────────────────────────

const VARIANT_COMPONENTS: Record<ShaderVariant, ComponentType<Record<string, unknown>>> = {
  "mesh-gradient": MeshGradient as ComponentType<Record<string, unknown>>,
  "grain-gradient": GrainGradient as ComponentType<Record<string, unknown>>,
  "dot-grid": DotGrid as ComponentType<Record<string, unknown>>,
  "dot-orbit": DotOrbit as ComponentType<Record<string, unknown>>,
  warp: Warp as ComponentType<Record<string, unknown>>,
  waves: Waves as ComponentType<Record<string, unknown>>,
  water: Water as ComponentType<Record<string, unknown>>,
  voronoi: Voronoi as ComponentType<Record<string, unknown>>,
  swirl: Swirl as ComponentType<Record<string, unknown>>,
  "smoke-ring": SmokeRing as ComponentType<Record<string, unknown>>,
  "static-radial-gradient": StaticRadialGradient as ComponentType<Record<string, unknown>>,
  "neuro-noise": NeuroNoise as ComponentType<Record<string, unknown>>,
  metaballs: Metaballs as ComponentType<Record<string, unknown>>,
  "god-rays": GodRays as ComponentType<Record<string, unknown>>,
  spiral: Spiral as ComponentType<Record<string, unknown>>,
  dithering: Dithering as ComponentType<Record<string, unknown>>,
  "pulsing-border": PulsingBorder as ComponentType<Record<string, unknown>>,
  "color-panels": ColorPanels as ComponentType<Record<string, unknown>>,
  "static-mesh-gradient": StaticMeshGradient as ComponentType<Record<string, unknown>>,
  "simplex-noise": SimplexNoise as ComponentType<Record<string, unknown>>,
  "perlin-noise": PerlinNoise as ComponentType<Record<string, unknown>>,
};

// ── Reduced motion ─────────────────────────────────────────────────────────

const motionQuery = "(prefers-reduced-motion: reduce)";

function observeMotion(update: () => void) {
  const media = matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

export function useShaderReducedMotion() {
  return useSyncExternalStore(
    observeMotion,
    () => matchMedia(motionQuery).matches,
    () => false,
  );
}

// ── Core component ─────────────────────────────────────────────────────────

export function KalosShaderBackground({ variant, speed, className, ...rest }: KalosShaderBackgroundProps) {
  const Shader = VARIANT_COMPONENTS[variant];
  const reducedMotion = useShaderReducedMotion();
  if (!Shader) return null;
  const props: Record<string, unknown> = { ...rest };
  if (typeof speed === "number") props.speed = speed;
  if (reducedMotion && !STATIC_VARIANTS.has(variant)) props.speed = 0;
  return <Shader {...props} className={cn("h-full w-full", className)} />;
}

// ── Preset definitions (27 presets across 21 variants) ─────────────────────

type PresetEntry = {
  id: string;
  label: string;
  variant: ShaderVariant;
  props: Record<string, unknown>;
};

export const SHADER_PRESETS: PresetEntry[] = [
  { id: "mesh-gradient",          label: "Mesh",             variant: "mesh-gradient",          props: { colors: ["#e0eaff","#241d9a","#f75092","#9f50d3"], distortion: 0.8, swirl: 0.3, speed: 0.4 } },
  { id: "grain-gradient",         label: "Grain",            variant: "grain-gradient",         props: { colors: ["#7300ff","#eba8ff","#00bfff","#2a00ff"], colorBack: "#000000", softness: 0.6, speed: 0.5 } },
  { id: "grain-sunset",           label: "Grain: Sunset",    variant: "grain-gradient",         props: { colors: ["#ff7a00","#ff2e93","#ffce54","#8a2be2"], colorBack: "#1a0500", softness: 0.7, speed: 0.5 } },
  { id: "grain-pastel",           label: "Grain: Pastel",    variant: "grain-gradient",         props: { colors: ["#ffd6e8","#c9e4ff","#fff3c4","#d9c9ff"], colorBack: "#ffffff", softness: 0.85, speed: 0.5 } },
  { id: "mesh-aurora",            label: "Mesh: Aurora",     variant: "mesh-gradient",          props: { colors: ["#00ffb2","#0072ff","#a200ff","#001a2c"], distortion: 0.6, swirl: 0.5, speed: 0.4 } },
  { id: "mesh-citrus",            label: "Mesh: Citrus",     variant: "mesh-gradient",          props: { colors: ["#fff200","#ff8a00","#ff3d00","#ffe08a"], distortion: 0.7, swirl: 0.4, speed: 0.4 } },
  { id: "warp",                   label: "Warp",             variant: "warp",                   props: { colors: ["#121212","#9470ff","#121212","#8838ff"], speed: 0.5 } },
  { id: "waves",                  label: "Waves",            variant: "waves",                  props: { colorFront: "#ffbb00", colorBack: "#000000" } },
  { id: "voronoi",                label: "Voronoi",          variant: "voronoi",                props: { colors: ["#ff8247","#ffe53d"], speed: 0.5 } },
  { id: "swirl",                  label: "Swirl",            variant: "swirl",                  props: { colorBack: "#180018", colors: ["#ffd1d1","#ff8a8a","#660000"], speed: 0.5 } },
  { id: "dot-orbit",              label: "Orbit",            variant: "dot-orbit",              props: { colors: ["#ffc96b","#ff6200","#ff2f00"], colorBack: "#000000", speed: 0.5 } },
  { id: "dot-grid",               label: "Grid",             variant: "dot-grid",               props: { colorBack: "#000000", colorFill: "#ffffff", colorStroke: "#ffaa00" } },
  { id: "smoke-ring",             label: "Smoke",            variant: "smoke-ring",             props: { colorBack: "#000000", colors: ["#ffffff"], speed: 0.5 } },
  { id: "static-radial-gradient", label: "Radial",           variant: "static-radial-gradient", props: { colorBack: "#000000", colors: ["#00bbff","#00ffe1","#ffffff"] } },
  { id: "neuro-noise",            label: "Neuro",            variant: "neuro-noise",            props: { colorFront: "#ffffff", colorMid: "#47a6ff", colorBack: "#000000", speed: 0.5 } },
  { id: "water",                  label: "Water",            variant: "water",                  props: { colorBack: "#909090", colorHighlight: "#ffffff", speed: 0.5 } },
  { id: "metaballs",              label: "Metaballs",        variant: "metaballs",              props: { colors: ["#ff5cf4","#4d9eff","#000000"], colorBack: "#000000", speed: 0.5 } },
  { id: "god-rays",               label: "Rays",             variant: "god-rays",               props: { colors: ["#ffcc66","#ff6a00"], colorBack: "#000000", speed: 0.5 } },
  { id: "spiral",                 label: "Spiral",           variant: "spiral",                 props: { colors: ["#7a5cff","#ff5ca6","#000000"], speed: 0.5 } },
  { id: "dithering",              label: "Dither",           variant: "dithering",              props: { colorBack: "#000000", colorFront: "#00ff9d", speed: 0.5 } },
  { id: "pulsing-border",         label: "Pulse",            variant: "pulsing-border",         props: { colors: ["#00e5ff","#7000ff","#ff00c8"], colorBack: "#000000", speed: 0.5 } },
  { id: "color-panels",           label: "Panels",           variant: "color-panels",           props: { colors: ["#ff3d68","#ffb800","#3d7aff","#00ffb2"], speed: 0.5 } },
  { id: "static-mesh-gradient",   label: "Static Mesh",      variant: "static-mesh-gradient",   props: { colors: ["#ff8a3d","#ff3d9a","#3d5aff","#0a0a0a"] } },
  { id: "static-mesh-dusk",       label: "Mesh: Dusk",       variant: "static-mesh-gradient",   props: { colors: ["#2b1055","#7597de","#f6a1c8","#0d0221"] } },
  { id: "radial-ember",           label: "Radial: Ember",    variant: "static-radial-gradient", props: { colorBack: "#0a0000", colors: ["#ff5100","#ffce00","#4a0000"] } },
  { id: "simplex-noise",          label: "Simplex",          variant: "simplex-noise",          props: { colors: ["#ff6ec7","#6ec7ff","#000000"], speed: 0.5 } },
  { id: "perlin-noise",           label: "Perlin",           variant: "perlin-noise",           props: { colorFront: "#00ffd5", colorBack: "#000000", speed: 0.5 } },
];

export const SHADER_VARIANTS_FILTERED = SHADER_PRESETS.filter(
  (p, i, arr) => arr.findIndex(q => q.variant === p.variant) === i,
);

// ── Sliding indicator hook ─────────────────────────────────────────────────

// `instant` marks the first measurement so the indicator appears without a transition
type IndicatorStyle = { left: number; top: number; width: number; height: number; instant: boolean };

function useIndicator(
  listRef: React.RefObject<HTMLDivElement | null>,
  active: number,
): IndicatorStyle | null {
  const [style, setStyle] = useState<IndicatorStyle | null>(null);

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const btn = list.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!btn) return;
    // Use offsetLeft/offsetTop so position is correct regardless of scroll offset
    setStyle(prev => ({
      left: btn.offsetLeft,
      top: btn.offsetTop,
      width: btn.offsetWidth,
      height: btn.offsetHeight,
      instant: prev === null,
    }));
  }, [listRef, active]);

  // Fire synchronously on paint to avoid flicker on first render
  useLayoutEffect(() => { measure(); }, [measure]);

  // Re-measure on resize
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [listRef, measure]);

  return style;
}

// ── Tab-based gallery ──────────────────────────────────────────────────────

export type KalosShaderBackgroundGalleryProps = {
  presets?: readonly string[];
  autoplayMs?: number;
  className?: string;
};

export function KalosShaderBackgroundGallery({
  presets,
  autoplayMs = AUTOPLAY_MS,
  className,
}: KalosShaderBackgroundGalleryProps) {
  const entries = presets
    ? presets.map(id => SHADER_PRESETS.find(p => p.id === id)).filter(Boolean) as PresetEntry[]
    : SHADER_PRESETS;

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useShaderReducedMotion();
  const timer = useRef<number>(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || paused || entries.length < 2) return;
    timer.current = window.setInterval(
      () => setActive(i => (i + 1) % entries.length),
      autoplayMs,
    );
    return () => window.clearInterval(timer.current);
  }, [reducedMotion, paused, autoplayMs, entries.length]);

  const indicatorStyle = useIndicator(listRef, active);

  // Scroll the active tab into view within the tab list only, never the page
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const btn = list.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!btn || list.scrollWidth <= list.clientWidth) return;
    const listRect = list.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const offset = btnRect.left - listRect.left - (list.clientWidth - btnRect.width) / 2;
    list.scrollTo({ left: list.scrollLeft + offset, behavior: "smooth" });
  }, [active]);

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => setPaused(false), []);

  if (!entries.length) return null;
  const current = entries[active] ?? entries[0];

  return (
    <div
      className={cn("kalos-sb-demo", className)}
      onMouseEnter={pause}
      onMouseLeave={resume}
    >
      {/* Stage */}
      <div
        className="kalos-sb-demo__stage"
        aria-live="polite"
        aria-atomic="true"
        aria-label={current.label}
      >
        <div className="kalos-sb-demo__canvas" key={current.id}>
          <KalosShaderBackground variant={current.variant} {...current.props} />
        </div>
      </div>

      {/* Tab pill container */}
      <div className="kalos-sb-demo__strip-wrap">
        <div
          ref={listRef}
          className="kalos-sb-demo__strip"
          role="tablist"
          aria-label="Shader 变体"
        >
          {/* Sliding background indicator */}
          {indicatorStyle && (
            <span
              className={cn(
                "kalos-sb-demo__indicator",
                indicatorStyle.instant && "kalos-sb-demo__indicator--instant",
              )}
              style={{
                left: indicatorStyle.left,
                top: indicatorStyle.top,
                width: indicatorStyle.width,
                height: indicatorStyle.height,
              }}
              aria-hidden="true"
            />
          )}

          {entries.map((entry, i) => (
            <button
              key={entry.id}
              role="tab"
              data-index={i}
              aria-selected={i === active}
              className={cn(
                "kalos-sb-demo__tab",
                i === active && "kalos-sb-demo__tab--active",
              )}
              onClick={() => { setActive(i); pause(); }}
              onFocus={pause}
              onBlur={resume}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Site preview ────────────────────────────────────────────────────────────

export function KalosShaderBackgroundPreview() {
  return <KalosShaderBackgroundGallery />;
}
