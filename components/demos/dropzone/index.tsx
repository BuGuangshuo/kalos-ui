"use client";

import "../surface.css";
import { KalosDropzone, type KalosDropzoneProps } from "@/registry/kalos/kalos-dropzone";

const fileTypes = [".pdf", ".png", ".jpg", ".xlsx", ".docx", ".mp4"];

export function DropzoneDemo({ compact, variant = "area" }: { compact?: boolean; variant?: KalosDropzoneProps["variant"] }) {
  return <KalosDropzone variant={variant} accept={fileTypes} autoplay={!compact && variant === "area"} />;
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-dropzone">
      <DropzoneDemo />
    </div>
  );
}
