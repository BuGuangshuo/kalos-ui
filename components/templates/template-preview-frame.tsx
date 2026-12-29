import type { Ref } from "react";
import "@/components/block-details.css";
import "./template-preview.css";

export function TemplatePreviewFrame({ name, previewHref, frameRef, loading }: {
  name: string;
  previewHref: string;
  frameRef?: Ref<HTMLIFrameElement>;
  loading?: "lazy" | "eager";
}) {
  return <div className="block-stage template-preview-stage" data-sidebar={name.startsWith("Sidebar/") || undefined} role="region" aria-label={`${name} 模版预览`}>
    <div className="template-preview-viewport">
      <iframe ref={frameRef} src={previewHref} loading={loading} title={`${name} 交互预览`} className="block size-full border-0" />
    </div>
  </div>;
}
