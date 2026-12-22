"use client";

import { Component, createRef, type CSSProperties, type ReactNode } from "react";
import { styleHref, styleText } from "@/components/ui/kalos-blur-crossfade-styles";

export type KalosBlurCrossfadeProps = {
  id: string | number;
  children: ReactNode;
  duration?: number;
  blur?: number;
  morph?: "height" | "both" | "none";
  as?: "div" | "span";
  className?: string;
  style?: CSSProperties;
};

type Frame = Pick<KalosBlurCrossfadeProps, "id" | "children">;
type Layers = { current: Frame; previous: Frame | null };
type Size = { width: number; height: number };

export class KalosBlurCrossfade extends Component<KalosBlurCrossfadeProps, Layers, Size | null> {
  state: Layers = { current: this.props, previous: null };
  private box = createRef<HTMLElement>();
  private resize?: Animation;

  static getDerivedStateFromProps({ id, children }: Frame, { current, previous }: Layers): Layers {
    return { current: { id, children }, previous: id === current.id ? previous : current };
  }

  // Capture the interpolated size before React replaces the content, even mid-swap.
  getSnapshotBeforeUpdate(prev: KalosBlurCrossfadeProps) {
    const box = this.box.current;
    if (!box || prev.id === this.props.id) return null;
    return { width: box.offsetWidth, height: box.offsetHeight };
  }

  componentDidUpdate(_: KalosBlurCrossfadeProps, __: Layers, from: Size | null) {
    const box = this.box.current;
    if (!box || !from) return;
    this.resize?.cancel();
    const { duration = 420, morph = "height" } = this.props;
    if (morph === "none" || duration <= 0) return;
    const size = ({ width, height }: Size) => ({
      height: height + "px",
      ...(morph === "both" && { width: width + "px" }),
    });
    this.resize = box.animate([
      size(from), size({ width: box.offsetWidth, height: box.offsetHeight }),
    ], { duration, easing: getComputedStyle(box).getPropertyValue("--kbc-ease"), fill: "backwards" });
  }

  componentWillUnmount() {
    this.resize?.cancel();
  }

  render() {
    const { as: Tag = "div", morph = "height", duration = 420, blur = 10, className = "", style } = this.props;
    const { current, previous } = this.state;
    const variables = {
      "--kbc-time": Math.max(0, duration) + "ms",
      "--kbc-blur": Math.max(0, blur) + "px",
      ...style,
    } as CSSProperties;
    return (
      <Tag ref={node => { this.box.current = node; }} className={`kalos-blur-crossfade ${className}`}
        style={variables} data-morph={morph} data-swapping={previous ? "" : undefined}>
        <style href={styleHref} precedence="default">{styleText}</style>
        <Tag key={typeof current.id + current.id} className="kbc-layer"
          onAnimationEnd={event => {
            if (event.target === event.currentTarget && event.animationName === "kbc-enter") {
              this.setState({ previous: null });
            }
          }}>
          {current.children}
        </Tag>
        {previous && (
          <Tag key={typeof previous.id + previous.id} className="kbc-layer" aria-hidden="true" inert>
            {previous.children}
          </Tag>
        )}
      </Tag>
    );
  }
}
