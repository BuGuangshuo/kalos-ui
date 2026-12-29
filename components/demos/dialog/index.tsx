"use client";

import "../surface.css";
import { Toaster } from "@/components/ui/sonner";
import { KalosDialog } from "@/registry/kalos/kalos-dialog";
import { toast } from "sonner";
import { useState } from "react";
import { KalosButton } from "@/registry/kalos/kalos-button";
import { KalosInput } from "@/registry/kalos/kalos-input";
import { FieldGroup } from "@/components/ui/field";
import { controlStyles } from "@/components/ui/kalos-styles";

export function DialogDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [contact, setContact] = useState({ name: "", email: "" });
  const changeDialogOpen = (open: boolean) => {
    if (open) setContact({ name: "", email: "" });
    setDialogOpen(open);
  };
  return (
    <KalosDialog
      trigger="打开对话框"
      title="添加联系人"
      open={dialogOpen}
      onOpenChange={changeDialogOpen}
      footer={<>
        <KalosButton variant="outline" onClick={() => setDialogOpen(false)}>取消</KalosButton>
        <KalosButton onClick={() => { setDialogOpen(false); toast.success("联系人已添加"); }}>保存</KalosButton>
      </>}
    >
      <FieldGroup className={controlStyles.dialogForm}>
        <KalosInput label="姓名" placeholder="请输入姓名" autoComplete="off" value={contact.name} onChange={event => setContact({ ...contact, name: event.target.value })} />
        <KalosInput label="邮箱地址" type="email" placeholder="you@example.com" autoComplete="off" value={contact.email} onChange={event => setContact({ ...contact, email: event.target.value })} />
      </FieldGroup>
    </KalosDialog>
  );
}

export default function Demo({ withToaster = true }: { withToaster?: boolean }) {
  return (
    <div className="kalos-demo-surface" data-component="kalos-dialog">
      <DialogDemo />
      {withToaster && <Toaster position="bottom-right" />}
    </div>
  );
}
