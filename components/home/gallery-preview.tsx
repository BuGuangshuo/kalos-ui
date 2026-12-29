"use client";

import { useEffect, useState } from "react";
import { Check, ChevronUp, CircleCheck, X } from "lucide-react";
import { KalosButton } from "@/registry/kalos/kalos-button";
import { CommandMenuDemo } from "@/components/demos/command-menu";
import { CatalogPreview } from "@/components/catalog-preview";
import { DropdownMenuPanelPreview } from "@/components/demos/dropdown-menu";
import { controlStyles } from "@/components/ui/kalos-styles";
import { KalosProgress } from "@/registry/kalos/kalos-progress";
import { KalosSwitch } from "@/registry/kalos/kalos-switch";
import { KalosSegmentedControl } from "@/registry/kalos/kalos-segmented-control";
import { KalosInput } from "@/registry/kalos/kalos-input";

function useStep(length: number, delay: number) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setStep((value) => (value + 1) % length),
      delay,
    );
    return () => clearInterval(timer);
  }, [length, delay]);
  return step;
}

const frameworks = ["React", "Vue", "Svelte", "Solid", "Preact", "Vanilla"];
function SelectPreview() {
  const selected = useStep(frameworks.length, 1700);
  return (
    <div className="kg-select">
      <div className={controlStyles.selectControlStatic}>
        <span>Framework</span>
        {frameworks[selected]}
        <ChevronUp size={14} />
      </div>
      <div className={controlStyles.dropdownPanel}>
        <div
          className="kg-cursor"
          style={{ transform: `translateY(${selected * 32}px)` }}
        />
        {frameworks.map((name, i) => (
          <div key={name} className={controlStyles.dropdownItem}>
            <i style={{ opacity: 0.4 + i * 0.12 }} />
            {name}
            {selected === i && <Check size={14} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function Cycle({ slug }: { slug: string }) {
  const step = useStep(6, 1350);
  switch (slug) {
    case "kalos-progress":
      return (
        <div className="w-full">
          <KalosProgress
            label="上传设计文档"
            value={[12, 34, 58, 72, 89, 100][step]}
          />
        </div>
      );
    case "kalos-segmented-control":
      return (
        <KalosSegmentedControl
          aria-label="日期范围"
          value={String(step % 3)}
          options={["日", "周", "月"].map((label, i) => ({
            label,
            value: String(i),
          }))}
        />
      );
    case "kalos-switch":
      return (
        <div className="demo-form">
          <KalosSwitch label="消息通知" checked={step % 3 !== 0} />
          <KalosSwitch label="每周摘要" checked={step % 3 === 2} />
        </div>
      );
    case "kalos-input":
      return (
        <div className="demo-form">
          <KalosInput
            readOnly
            label="邮箱地址"
            value={"hello@kalosui.dev".slice(0, (step + 1) * 4)}
          />
        </div>
      );
  }
}

// Keep popups inside the preview so they never portal out or take focus.
function PanelPreview({ slug }: { slug: string }) {
  const alert = slug === "kalos-alert-dialog";
  const drawer = slug === "kalos-drawer";
  return (
    <div
      className={controlStyles.dialogSurface + " kg-panel"}
      data-drawer={drawer}
    >
      <div className="flex items-center justify-between text-[15px] font-medium">
        {alert ? "删除这个文件？" : "添加联系人"}
        {!alert && <X size={16} />}
      </div>
      {alert ? (
        <p className="text-[var(--kh-dim)]">文件将被永久删除，无法撤销。</p>
      ) : (
        <>
          <KalosInput label="姓名" placeholder="输入姓名" />
          <KalosInput label="邮箱地址" placeholder="name@example.com" />
        </>
      )}
      <div className="flex justify-end gap-2">
        <KalosButton variant="outline">取消</KalosButton>
        <KalosButton variant={alert ? "destructive" : "default"}>
          {alert ? "删除文件" : "保存"}
        </KalosButton>
      </div>
    </div>
  );
}

export function GalleryPreview({ slug }: { slug: string }) {
  let sample;
  switch (slug) {
    case "kalos-command-menu":
      sample = <CommandMenuDemo compact={false} autoFocus={false} />;
      break;
    case "kalos-alert-dialog":
    case "kalos-dialog":
    case "kalos-drawer":
      sample = <PanelPreview slug={slug} />;
      break;
    case "kalos-toast":
      sample = (
        <div className={controlStyles.dialogSurface + " kg-toast"}>
          <CircleCheck size={16} />
          文件已删除
          <KalosButton variant="outline" className="ml-auto">
            撤销
          </KalosButton>
        </div>
      );
      break;
    case "kalos-select":
      sample = <SelectPreview />;
      break;
    case "kalos-dropdown-menu":
      sample = <DropdownMenuPanelPreview />;
      break;
    case "kalos-progress":
    case "kalos-switch":
    case "kalos-segmented-control":
    case "kalos-input":
      sample = <Cycle slug={slug} />;
      break;
  }
  return (
    <CatalogPreview
      slug={slug}
      compact={slug !== "kalos-otp-input" && slug !== "kalos-dropzone"}
    >
      {sample}
    </CatalogPreview>
  );
}
