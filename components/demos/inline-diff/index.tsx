"use client";

import "../surface.css";
import "./styles.css";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import {
  KalosInlineDiff,
  type InlineDiffHandle,
} from "@/registry/kalos/kalos-inline-diff";

export function InlineDiffDemo() {
  const root = useRef<HTMLDivElement>(null);
  const review = useRef<InlineDiffHandle>(null);
  const visible = useInView(root);
  const [manual, setManual] = useState(false);
  useEffect(() => {
    if (manual) return;
    if (!visible) {
      review.current?.reset();
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    function run(step: number) {
      const index = Math.floor(step / 2);
      if (step === 8) review.current?.reset();
      else if (step === 3) review.current?.reject(index);
      else if (step % 2) review.current?.accept(index);
      else review.current?.highlight(index);
      timer = setTimeout(
        () => run((step + 1) % 9),
        step === 7 ? 3000 : step === 8 ? 1000 : step % 2 ? 500 : 1050,
      );
    }
    timer = setTimeout(() => run(0), 1000);
    return () => clearTimeout(timer);
  }, [manual, visible]);
  const stop = () => setManual(true);
  return (
    <div
      ref={root}
      className="kid-demo"
      onPointerEnter={stop}
      onFocusCapture={stop}
      onPointerDown={stop}
    >
      <KalosInlineDiff
        ref={review}
        label="AI 建议 · 精简活动通知"
        original="本周六上午九点，我们将在老码头的钟楼下集合。坐公交来的朋友可以在滨江路站下车，沿着河岸往东走五分钟就能看到钟楼。九点一刻出发，我们沿着河边的小路步行到灯塔。全程约四公里，途中会在观景台停留十分钟，方便大家拍照。预计十一点半到达灯塔，想一起吃午饭的朋友可以留下来，在草坪上野餐。请大家记得带上水和遮阳帽，参加野餐的朋友请自备午餐。如遇雨天，活动将推迟到下周六。"
        suggested="本周六上午九点，我们在老码头的钟楼下集合。坐公交来的朋友可以在滨江路站下车，沿着河岸往东走五分钟就能看到钟楼。九点一刻出发，我们沿着河边的小路走到灯塔。全程约四公里，途中会在观景台停留十分钟，方便大家拍照。预计十一点半到达灯塔，想一起吃午饭的朋友可以留下来，在草坪上野餐。请带上水和遮阳帽，参加野餐的朋友请自备午餐。如遇雨天，活动顺延到下周六。"
      />
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-inline-diff">
      <InlineDiffDemo />
    </div>
  );
}
