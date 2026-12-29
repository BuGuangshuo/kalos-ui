"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { BlockSlug } from "@/lib/blocks";

export const blockPreviews: Record<BlockSlug, ComponentType> = {
  "pricing-plans": dynamic(() => import("@/components/demos/pricing-plans")),
  "logo-marquee": dynamic(() => import("@/components/demos/logo-marquee")),
  "invoice-credit": dynamic(() => import("@/components/demos/invoice-credit")),
  "testimonial-wall": dynamic(() => import("@/components/demos/testimonial-wall")),
  "task-board": dynamic(() => import("@/components/demos/task-board")),
  "agent-overview": dynamic(() => import("@/components/demos/agent-overview")),
  "before-after-slider": dynamic(() => import("@/components/demos/before-after-slider")),
  "shader-background": dynamic(() => import("@/components/demos/shader-background")),
};
