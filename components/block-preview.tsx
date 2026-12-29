"use client";

import { PreviewTabs } from "@/components/preview-tabs";
import type { BlockSlug } from "@/lib/blocks";
import { blockPreviews } from "@/components/block-previews";

export function BlockPreview({ slug, prompt }: { slug: BlockSlug; prompt: string }) {
  const Preview = blockPreviews[slug];
  return <PreviewTabs slug={`kalos-${slug}`} prompt={prompt}>
    <div className="block-stage" data-block={slug}>
      <Preview />
    </div>
  </PreviewTabs>;
}
