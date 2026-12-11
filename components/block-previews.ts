"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { BlockSlug } from "@/lib/blocks";

export const blockPreviews: Record<BlockSlug, ComponentType> = {
  "pricing-plans": dynamic(() => import("@/registry/kalos/blocks/pricing-plans").then(m => m.KalosPricingPlansPreview)),
  "logo-marquee": dynamic(() => import("@/registry/kalos/blocks/logo-marquee").then(m => m.KalosLogoMarqueePreview)),
  "invoice-credit": dynamic(() => import("@/registry/kalos/blocks/invoice-credit").then(m => m.KalosInvoiceCreditPreview)),
  "testimonial-wall": dynamic(() => import("@/registry/kalos/blocks/testimonial-wall").then(m => m.KalosTestimonialWallPreview)),
  "task-board": dynamic(() => import("@/registry/kalos/blocks/task-board").then(m => m.KalosTaskBoardPreview)),
  "agent-overview": dynamic(() => import("@/registry/kalos/blocks/agent-overview").then(m => m.KalosAgentOverviewPreview)),
  "before-after-slider": dynamic(() => import("@/registry/kalos/blocks/before-after-slider").then(m => m.KalosBeforeAfterSliderPreview)),
  "shader-background": dynamic(() => import("@/registry/kalos/blocks/shader-background").then(m => m.KalosShaderBackgroundPreview)),
};
