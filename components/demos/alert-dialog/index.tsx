"use client";

import "../surface.css";
import { Toaster } from "@/components/ui/sonner";
import { KalosAlertDialog } from "@/registry/kalos/kalos-alert-dialog";
import { toast } from "sonner";

export function AlertDialogDemo() {
  return <KalosAlertDialog
    trigger="删除文件"
    title="删除这个文件？"
    description="文件将被永久删除，无法撤销。"
    actionLabel="删除文件"
    onConfirm={() => toast.success("文件已删除")}
  />;
}

export default function Demo({ withToaster = true }: { withToaster?: boolean }) {
  return (
    <div className="kalos-demo-surface" data-component="kalos-alert-dialog">
      <AlertDialogDemo />
      {withToaster && <Toaster position="bottom-right" />}
    </div>
  );
}
