"use client";

import "../surface.css";
import "../form.css";

import { KalosProgress } from "@/registry/kalos/kalos-progress";
import { useState } from "react";
import { KalosButton } from "@/registry/kalos/kalos-button";
import { ArrowRight } from "lucide-react";

export function ProgressDemo() {
  const [progress, setProgress] = useState(68);
  return (
    <div className="demo-form">
      <KalosProgress
        label={progress === 100 ? "上传完成" : "文件上传中"}
        value={progress}
      />
      <KalosButton
        variant="outline"
        onClick={() =>
          setProgress((value) =>
            value >= 100 ? 0 : Math.min(100, value + 16),
          )
        }
      >
        {progress === 100 ? "重新上传" : "继续上传"}
        <ArrowRight data-icon="inline-end" />
      </KalosButton>
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-progress">
      <ProgressDemo />
    </div>
  );
}
