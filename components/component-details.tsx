import { PreviewTabs } from "@/components/preview-tabs";
import { componentReference } from "@/lib/component-reference";
export { ComponentInstallation } from "@/components/component-installation";
import { ReferenceTable } from "@/components/reference-table";

export async function ComponentDetails({
  slug,
  prompt,
}: {
  slug: string;
  prompt: string;
}) {
  const { default: Demo } = await import(`./demos/${slug.replace(/^kalos-/, "")}/index.tsx`);
  return (
    <PreviewTabs slug={slug} prompt={prompt}>
      <div className="detail-preview">
        <Demo withToaster={false} />
      </div>
    </PreviewTabs>
  );
}

export function ComponentReference({ slug }: { slug: string }) {
  const { props, keyboard } = componentReference(slug);
  return <ReferenceTable props={props} keyboard={keyboard} />;
}
