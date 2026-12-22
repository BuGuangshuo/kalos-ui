"use client";

import { PreviewTabs } from "@/components/preview-tabs";
import { ComboboxDemo } from "@/components/combobox-demo";
import { ComponentDemo } from "@/components/demos";
import { componentReference } from "@/lib/component-reference";
export { ComponentInstallation } from "@/components/component-installation";
import { ReferenceTable } from "@/components/reference-table";

export function ComponentDetails({
  slug,
  source,
  prompt,
}: {
  slug: string;
  source: string;
  prompt: string;
}) {
  return (
    <PreviewTabs slug={slug} source={source} prompt={prompt}>
      <div className="detail-preview">
        <div className="detail-preview-surface" data-component={slug}>
          {slug === "kalos-combobox" ? <ComboboxDemo initialOpen /> : <ComponentDemo slug={slug} />}
        </div>
      </div>
    </PreviewTabs>
  );
}

export function ComponentReference({ slug }: { slug: string }) {
  const { props, keyboard } = componentReference(slug);
  return <ReferenceTable props={props} keyboard={keyboard} />;
}
