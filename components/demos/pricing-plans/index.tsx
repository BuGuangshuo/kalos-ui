"use client";

import { KalosPricingPlans, type PricingPlansProps } from "@/registry/kalos/blocks/pricing-plans/component";

export default function KalosPricingPlansPreview({ appearance = "clean" }: Pick<PricingPlansProps, "appearance">) {
  return <div className="kp-preview"><div className="kp-preview-inner"><KalosPricingPlans appearance={appearance} /></div></div>;
}
