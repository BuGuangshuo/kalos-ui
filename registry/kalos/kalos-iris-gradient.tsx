"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { styleHref, styleText } from "@/components/ui/kalos-iris-gradient-styles";

const channels = ["paper", "light", "mid", "deep", "accent"] as const;
type IrisProps = {
  children?: ReactNode;
  colors?: readonly [string, string, string, string, string];
  speed?: number;
  fade?: number;
  intensity?: number;
  className?: string;
  style?: CSSProperties;
};

const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = (vec2(p.x,1.-p.y)-.5)*1.16+.5;
  gl_Position = vec4(2.*p-1.,0.,1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform float phase, fade, intensity;
uniform vec3 palette[5];

float bell(float x, float width) {
  float u = x / width;
  return exp(-u*u);
}
float noise(vec2 p) {
  return sin(p.x + sin(p.y)) * cos(p.y - .6*sin(p.x));
}
void main() {
  float t = phase;
  vec2 orbit = vec2(cos(t),sin(t));
  vec2 p = uv;
  // Bend the field twice on a closed path. Higher frequencies stay at the edges.
  p += .085*vec2(noise(p*5.+orbit*2.),noise(p.yx*5.-orbit*2.));
  p += .045*vec2(noise(p.yx*9.+orbit.yx),noise(p*8.-orbit.yx));
  float y = p.y-.63;
  float axis = .613 + .107*sin(t-.26) + .205*y*cos(t-1.) - .44*y*y;
  float ridge = bell(p.x-axis,.044+.047*sin(t)*sin(t)) * bell(y,.46);
  float edge = .212+.157*cos(t+1.)+.16*y*sin(2.*t)+.055*sin(8.*y+t);
  float fold = bell(p.x-edge,.114+.026*cos(t)) * bell(y-.16,.48);
  float sweep = bell(p.y-.48-.27*p.x-.19*sin(t),.125)*bell(p.x-.08,.24);
  float glow = bell(p.x-.39,.27)*bell(y-.21,.43);
  float field = 1.01*ridge+(.72+.15*cos(t))*fold+.54*sweep+.29*glow;
  float blush = bell(p.x-(.475-.44*cos(t-.94)),.16+.085*cos(t-.94)) * bell(p.y-.94,.48);
  blush += (.45+.32*sin(t))*bell(p.x-axis-.18,.046+.02*cos(t))*bell(y+.17,.34);
  vec3 color = mix(palette[0],palette[1],smoothstep(.03,.34,field));
  color = mix(color,palette[2],smoothstep(.32,.66,field));
  color = mix(color,palette[3],smoothstep(.63,1.33,field));
  color = mix(color,palette[4],min(1.,blush*.85)*(1.-smoothstep(.12,.57,field)));
  float veil = mix(1.,smoothstep(.15,.72,uv.y),fade);
  pixel = vec4(mix(palette[0],color,intensity*veil),1.);
}`;

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function KalosIrisGradient({
  children, colors, speed = 20, fade = 1, intensity = .75, className = "", style,
}: IrisProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const overrides = colors && Object.fromEntries(channels.map((key, i) => [`--kig-${key}`, colors[i]]));
  useEffect(() => {
    const node = canvas.current!;
    const root = node.parentElement!;
    const gl = node.getContext("webgl2", { alpha: true, antialias: false });
    if (!gl) return;
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    let program: WebGLProgram | null;
    let frame = 0;
    let elapsed = 0;
    let previous = 0;
    let visible = false;

    function repaint() {
      if (!program || !visible) return;
      const css = getComputedStyle(root);
      const palette = channels.flatMap(key => {
        ctx.fillStyle = css.getPropertyValue(`--kig-${key}`).trim();
        ctx.fillRect(0, 0, 1, 1);
        const [r,g,b] = ctx.getImageData(0, 0, 1, 1).data;
        return [r/255,g/255,b/255];
      });
      gl!.uniform3fv(gl!.getUniformLocation(program, "palette[0]"), palette);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      // Keep the CSS gradient visible until the first frame has been drawn.
      node.style.opacity = "1";
    }
    function start() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!program || !visible || document.hidden) return;
      repaint();
      if (speed <= 0) return;
      const location = gl!.getUniformLocation(program, "phase");
      const tick = (now: number) => {
        if (!previous) previous = now;
        const delta = now - previous;
        if (delta >= 1000/30 - .5) {
          elapsed = (elapsed + delta) % (speed * 1000);
          previous = now;
          gl!.uniform1f(location, elapsed * Math.PI * 2 / (speed * 1000));
          gl!.drawArrays(gl!.TRIANGLES, 0, 3);
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    function setup() {
      program = createProgram(gl!);
      if (!program) return;
      gl!.useProgram(program);
      gl!.uniform1f(gl!.getUniformLocation(program, "fade"), clamp(fade));
      gl!.uniform1f(gl!.getUniformLocation(program, "intensity"), clamp(intensity));
      start();
    }
    function lost(event: Event) {
      event.preventDefault();
      cancelAnimationFrame(frame);
      program = null;
      node.style.opacity = "0";
    }
    const size = new ResizeObserver(([{ contentRect: {width, height} }]) => {
      node.width = Math.max(1, Math.round(width * .406));
      node.height = Math.max(1, Math.round(height * .406));
      node.style.setProperty("--kig-blur", `${width * .017}px`);
      gl.viewport(0, 0, node.width, node.height);
      repaint();
    });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    const theme = new MutationObserver(repaint);
    for (let parent: HTMLElement | null = root; parent; parent = parent.parentElement) {
      theme.observe(parent, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    }
    setup();
    size.observe(root);
    view.observe(root);
    document.addEventListener("visibilitychange", start);
    node.addEventListener("webglcontextlost", lost);
    node.addEventListener("webglcontextrestored", setup);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", start);
      node.removeEventListener("webglcontextlost", lost);
      node.removeEventListener("webglcontextrestored", setup);
      if (program) gl.deleteProgram(program);
      // React can immediately reuse this canvas when props change or in Strict Mode.
      if (!node.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [speed, fade, intensity]);

  return (
    <div className={`kalos-iris-gradient ${className}`} style={{ ...overrides, ...style }}>
      <style href={styleHref} precedence="kalos">{styleText}</style>
      <div className="kig-field kig-fallback" aria-hidden="true" style={{ opacity: clamp(intensity) }} />
      <canvas className="kig-field" ref={canvas} aria-hidden="true" style={{ opacity: 0 }} />
      {children}
    </div>
  );
}
