"use client";

import { KalosTestimonialWall, type TestimonialWallProps, testimonials } from "@/registry/kalos/blocks/testimonial-wall/component";

export default function KalosTestimonialWallPreview({ appearance = "clean" }: Pick<TestimonialWallProps, "appearance">) {
  return (
    <section className="kalos-testimonial-wall-preview" data-appearance={appearance}>
      <div className="kalos-testimonial-wall-preview__content">
        <header className="kalos-testimonial-wall-preview__head">
          <p>Testimonials</p>
          <h2>Loved by product teams</h2>
        </header>
        <KalosTestimonialWall items={testimonials} speed={26} appearance={appearance} label="What product teams say" />
      </div>
    </section>
  );
}
