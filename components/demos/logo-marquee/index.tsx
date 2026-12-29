"use client";

import { KalosLogoMarquee, type LogoMarqueeProps, marqueeLogos } from "@/registry/kalos/blocks/logo-marquee/component";

export default function KalosLogoMarqueePreview({ appearance = "clean" }: Pick<LogoMarqueeProps, "appearance">) {
  return (
    <div className="kalos-logo-marquee-preview" data-appearance={appearance}>
      <div className="kalos-logo-marquee-preview__content">
        <p className="kalos-logo-marquee-preview__caption">Trusted by teams at</p>
        <KalosLogoMarquee appearance={appearance} logos={marqueeLogos} rows={2} speed={36} labels="beside" label="Companies that use the product" />
      </div>
    </div>
  );
}
