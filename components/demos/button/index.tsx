"use client";

import "../surface.css";
import "./styles.css";

import { Toaster } from "@/components/ui/sonner";
import { useEffect, useRef, useState } from "react";
import { Plus, Heart } from "lucide-react";
import { toast } from "sonner";
import { KalosButton } from "@/registry/kalos/kalos-button";

export function ButtonDemo() {
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return (
    <div className="demo-buttons">
      <div className="flex flex-wrap justify-center gap-2">
        <KalosButton
          loading={loading}
          onClick={() => {
            setLoading(true);
            timer.current = setTimeout(() => {
              setLoading(false);
              toast.success("更改已保存");
            }, 900);
          }}
        >
          主要按钮
        </KalosButton>
        <KalosButton
          variant="secondary"
          onClick={() => toast("这是一条操作反馈")}
        >
          次要按钮
        </KalosButton>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <KalosButton variant="outline" onClick={() => toast("成员已添加")}>
          <Plus data-icon="inline-start" />
          添加成员
        </KalosButton>
        <KalosButton variant="ghost" onClick={() => toast("操作已取消")}>
          取消
        </KalosButton>
        <KalosButton
          variant="outline"
          size="icon"
          aria-label="喜欢这个组件"
          onClick={() => toast.success("已收藏")}
        >
          <Heart />
        </KalosButton>
      </div>
      <div className="flex items-center justify-center gap-2">
        <KalosButton variant="destructive" onClick={() => toast("危险操作已触发")}>危险操作</KalosButton>
        <KalosButton disabled>禁用按钮</KalosButton>
      </div>
    </div>
  );
}

export default function Demo({ withToaster = true }: { withToaster?: boolean }) {
  return (
    <div className="kalos-demo-surface" data-component="kalos-button">
      <ButtonDemo />
      {withToaster && <Toaster position="bottom-right" />}
    </div>
  );
}
