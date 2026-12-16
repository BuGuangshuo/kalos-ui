import { useRef, useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Pencil, Plus, X } from "lucide-react";
import { DialogFooter, DialogHeader, DialogOverlay, DialogTitle } from "@/components/ui/dialog";
import { controlStyles as styles } from "@/components/ui/kalos-styles";
import { usePortalClass } from "@/components/ui/kalos-portal-class";
import { KalosButton } from "@/registry/kalos/kalos-button";
import { OwnerField } from "./owners";
import { KalosInput } from "@/registry/kalos/kalos-input";
import { KalosSelect } from "@/registry/kalos/kalos-select";
import { useFrame } from "../ai-chat-shell/app-shell";
import { KalosNumberInput } from "@/registry/kalos/kalos-number-input";
import { KalosDatePicker } from "@/registry/kalos/kalos-date-picker";
import { TableTag } from "@/components/ui/kalos-table-tag-select";
import { recordDate, type Column, type View, type Row } from "./data";

function fieldError(column: Column, text: string) {
  if (!text) return;
  if (column.label === "邮箱" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return "请输入有效的邮箱地址";
  if (column.label === "域名" && !/^[^\s./:]+(?:\.[^\s./:]+)+$/.test(text)) return "请输入域名，例如 example.com";
  if (column.kind === "number") {
    if (column.label === "席位" && !/^\d+$/.test(text)) return "请输入非负整数";
    if (Number(text) > Number.MAX_SAFE_INTEGER) return "数值过大";
    if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return "请输入非负数，最多两位小数";
    if (column.label === "成交概率" && Number(text) > 100) return "成交概率不能超过 100%";
  }
  if (column.kind === "date" && !recordDate(text)) return "请选择有效日期";
}

function displayValue(column: Column, text: string) {
  if (!text || column.kind !== "number") return text;
  if (column.label === "成交概率") return text + "%";
  if (column.label === "席位") return text;
  const prefix = ["金额", "ARR"].includes(column.label) ? "$" : "";
  return prefix + Number(text).toLocaleString("en-US");
}

function RecordForm({
  view,
  title,
  row,
  save,
}: {
  view: View;
  row?: Row;
  title: string;
  save: (cells: string[]) => void;
}) {
  const { theme } = useFrame();
  const [values, setValues] = useState(() =>
    view.columns.map((col, i) => {
      const text = row?.cells[i] ?? "";
      return col.kind === "number" ? text.replace(/[$,%]/g, "") : text;
    }),
  );
  const [submitted, setSubmitted] = useState(false);
  const errors = view.columns.map((col, i) =>
    i === 0 && !values[i].trim() ? "请输入" + col.label : fieldError(col, values[i].trim()),
  );
  function submit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (errors.some(Boolean)) return;
    save(view.columns.map((col, i) => displayValue(col, values[i].trim())));
  }
  return (
    <form noValidate onSubmit={submit}>
      <DialogHeader className={styles.dialogHeader}>
        <DialogTitle>{title}</DialogTitle>
        <Dialog.Close
          aria-label="关闭"
          render={<KalosButton variant="ghost" size="icon-sm" className="absolute top-3 right-3" />}
        >
          <X />
        </Dialog.Close>
      </DialogHeader>
      <div className={styles.dialogBody + " grid grid-cols-1 gap-3.5 sm:grid-cols-2"}>
        {view.columns.map((col, i) => {
          const change = (text: string) =>
            setValues((previous) => previous.map((value, j) => (i === j ? text : value)));
          const props = {
            label: col.label,
            value: values[i],
            required: i === 0,
            error: submitted ? errors[i] : undefined,
          };
          return (
            <div key={col.label} className={i === 0 && view.columns.length % 2 ? "sm:col-span-2" : "min-w-0"}>
              {col.kind === "owner" ? (
                <OwnerField value={props.value} onChange={change} />
              ) : col.options ? (
                <KalosSelect
                  {...props}
                  items={Object.keys(col.options).map((value) => ({
                    value,
                    label: value,
                    displayLabel: (
                      <span className="crm-screen inline-flex align-middle" data-theme={theme}>
                        <TableTag value={value} tagTones={col.options!} />
                      </span>
                    ),
                  }))}
                  clearable
                  onValueChange={change}
                  placeholder={"请选择" + col.label}
                />
              ) : col.kind === "number" ? (
                <KalosNumberInput
                  {...props}
                  value={props.value && Number.isFinite(Number(props.value)) ? Number(props.value) : null}
                  placeholder={col.label === "成交概率" ? "0–100" : "请输入" + col.label}
                  min={0}
                  max={col.label === "成交概率" ? 100 : Number.MAX_SAFE_INTEGER}
                  unit={col.label === "成交概率" ? "%" : undefined}
                  prefix={["金额", "ARR"].includes(col.label) ? "$" : undefined}
                  formatOptions={{ maximumFractionDigits: col.label === "席位" ? 0 : 2 }}
                  onValueChange={(value) => change(value === null ? "" : String(value))}
                />
              ) : col.kind === "date" ? (
                <KalosDatePicker
                  {...props}
                  value={recordDate(props.value)}
                  placeholder={col.label === "上次联系" ? "请选择上次联系日期" : "请选择" + col.label}
                  onChange={(date) => {
                    const year = date.getFullYear();
                    change(
                      (year === new Date().getFullYear() ? "" : year + "年") +
                        (date.getMonth() + 1) +
                        "月" +
                        date.getDate() +
                        "日",
                    );
                  }}
                />
              ) : (
                <KalosInput
                  {...props}
                  type={col.label === "邮箱" ? "email" : "text"}
                  placeholder={
                    col.label === "域名"
                      ? "example.com"
                      : col.label === "邮箱"
                        ? "name@example.com"
                        : "请输入" + col.label + (["账户", "公司", "交易"].includes(col.label) ? "名称" : "")
                  }
                  onChange={(e) => change(e.target.value)}
                  onClear={() => change("")}
                />
              )}
            </div>
          );
        })}
      </div>
      <DialogFooter>
        <Dialog.Close render={<KalosButton type="button" variant="outline" />}>取消</Dialog.Close>
        <KalosButton type="submit">{row ? "保存" : "创建"}</KalosButton>
      </DialogFooter>
    </form>
  );
}

export function RecordDialog({
  view,
  disabled,
  row,
  onSave,
  onUndo,
}: {
  view: View;
  disabled?: boolean;
  row?: Row;
  onSave: (cells: string[]) => void;
  onUndo?: (redo: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const { notify } = useFrame();
  const scope = usePortalClass();
  const popup = useRef<HTMLDivElement>(null);
  const entity = view.label === "续约" ? "续约" : view.entity;
  const title = (row ? "编辑" : "新建") + entity;
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      {row ? (
        <Dialog.Trigger
          aria-label={"编辑 " + (row.cells[0] || entity)}
          render={<KalosButton type="button" variant="ghost" size="icon" />}
        >
          <Pencil />
        </Dialog.Trigger>
      ) : (
        <div className={"crm-create " + scope}>
          <Dialog.Trigger
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
                event.preventDefault();
                onUndo?.(event.shiftKey);
              }
            }}
            disabled={disabled}
            render={<KalosButton type="button" />}
          >
            <Plus data-icon="inline-start" />
            {title}
          </Dialog.Trigger>
        </div>
      )}
      <Dialog.Portal className={scope}>
        <DialogOverlay />
        <Dialog.Popup
          ref={popup}
          initialFocus={popup}
          className={`fixed top-1/2 left-1/2 z-50 w-full max-w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-popover text-popover-foreground outline-none ${styles.font} sm:max-w-[600px] ${styles.dialogSurface} ${styles.dialogMotion}`}
        >
          <RecordForm
            view={view}
            title={title}
            row={row}
            save={(cells) => {
              onSave(cells);
              setOpen(false);
              notify(row ? "已保存更改" : "已创建" + entity);
            }}
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
