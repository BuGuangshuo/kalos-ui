import { useRef, useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Laptop, Smartphone, X } from "lucide-react";
import { DialogFooter, DialogHeader, DialogOverlay, DialogTitle } from "@/components/ui/dialog";
import { controlStyles as styles } from "@/components/ui/kalos-styles";
import { KalosButton } from "@/registry/kalos/kalos-button";
import { KalosInput } from "@/registry/kalos/kalos-input";
import { KalosSwitch } from "@/registry/kalos/kalos-switch";
import { useFrame } from "../ai-chat-shell/app-shell";
import "../dashboard-table/colors.css";

export type SettingsPage = "常规设置" | "修改密码" | "设备管理";

function PasswordForm({ close }: { close: () => void }) {
  const { notify } = useFrame();
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = String(form.get("next") ?? "");
    if (next.length < 8) return setError("新密码至少需要 8 个字符");
    if (next !== form.get("confirm")) return setError("两次输入的密码不一致");
    event.currentTarget.reset();
    close();
    notify("验证通过，演示不会修改真实密码");
  }
  return (
    <form onSubmit={submit} onChange={() => setError("")} noValidate>
      <div className={styles.dialogBody + " grid gap-3.5"}>
        <KalosInput
          name="next"
          label="新密码"
          placeholder="请输入至少 8 个字符的新密码"
          type="password"
          autoComplete="new-password"
          hint="仅供演示，请勿输入真实密码。"
          error={error.startsWith("新密码") ? error : undefined}
        />
        <KalosInput
          name="confirm"
          label="确认新密码"
          placeholder="请再次输入新密码"
          type="password"
          autoComplete="new-password"
          error={error.startsWith("两次") ? error : undefined}
        />
      </div>
      <DialogFooter>
        <KalosButton variant="outline" type="button" onClick={close}>
          取消
        </KalosButton>
        <KalosButton type="submit">确认修改</KalosButton>
      </DialogFooter>
    </form>
  );
}

export function AccountSettings({
  page,
  close,
  smart,
  sort,
  autoRead,
  setAutoRead,
}: {
  page?: SettingsPage;
  close: () => void;
  smart: boolean;
  sort: (value: boolean) => void;
  autoRead: boolean;
  setAutoRead: (value: boolean) => void;
}) {
  const { theme } = useFrame();
  const popup = useRef<HTMLDivElement>(null);
  const [phone, setPhone] = useState(true);
  const [last, setLast] = useState(page);
  if (page && page !== last) setLast(page);
  const title = page ?? last;
  return (
    <Dialog.Root
      open={!!page}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal className={"crm-controls " + theme}>
        <DialogOverlay />
        <Dialog.Popup
          ref={popup}
          initialFocus={popup}
          finalFocus={() => document.querySelector<HTMLButtonElement>(".mi-screen .ksb-account > button")}
          className={`fixed top-1/2 left-1/2 z-50 w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-popover text-popover-foreground outline-none ${styles.font} ${styles.dialogWidth} ${styles.dialogSurface} ${styles.dialogMotion}`}
        >
          <DialogHeader className={styles.dialogHeader}>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          <Dialog.Close
            aria-label="关闭"
            render={<KalosButton variant="ghost" size="icon" className="absolute top-2 right-2" />}
          >
            <X />
          </Dialog.Close>
          {title === "常规设置" ? (
            <div className={styles.dialogBody + " grid gap-3.5"}>
              <KalosSwitch label="智能收件箱" checked={smart} onCheckedChange={sort} />
              <KalosSwitch label="打开邮件时标为已读" checked={autoRead} onCheckedChange={setAutoRead} />
            </div>
          ) : title === "修改密码" ? (
            <PasswordForm close={close} />
          ) : (
            <div className={styles.dialogBody + " grid gap-3.5 text-[13px]"}>
              <div className="flex h-8 items-center gap-2">
                <Laptop size={16} />
                Chrome · macOS<span className="ml-auto opacity-60">当前设备</span>
              </div>
              {phone && (
                <div className="flex items-center gap-2">
                  <Smartphone size={16} />
                  Safari · iPhone
                  <KalosButton variant="outline" className="ml-auto" onClick={() => setPhone(false)}>
                    移除设备
                  </KalosButton>
                </div>
              )}
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
