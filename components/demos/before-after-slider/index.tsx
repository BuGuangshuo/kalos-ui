"use client";

import { KalosBeforeAfterSlider, type BeforeAfterSliderProps } from "@/registry/kalos/blocks/before-after-slider/component";

const BEFORE_SRC = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80&sat=-100";
const AFTER_SRC  = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80";

export default function KalosBeforeAfterSliderPreview({ appearance = "clean" }: Pick<BeforeAfterSliderProps, "appearance">) {
  return (
    <div className="kalos-bas-preview">
      <div className="kalos-bas-preview__inner">
        <div className="kalos-bas-preview__slider">
          <KalosBeforeAfterSlider
            appearance={appearance}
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
