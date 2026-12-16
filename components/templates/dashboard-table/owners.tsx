import { useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { KalosCombobox } from "@/registry/kalos/kalos-combobox";
import { usePortalClass } from "@/components/ui/kalos-portal-class";
import { portraits } from "./avatars";

const owners = [
  ["张明远", "zhang ming yuan"],
  ["刘思雨", "liu si yu"],
  ["李若彤", "li ruo tong"],
  ["王浩然", "wang hao ran"],
  ["程嘉", "cheng jia"],
  ["林哲", "lin zhe"],
].map(([name, pinyin], index) => ({
  value: name,
  label: name,
  avatar: portraits[index],
  keywords: [
    pinyin,
    pinyin.replaceAll(" ", ""),
    pinyin
      .split(" ")
      .map((part) => part[0])
      .join(""),
  ],
}));

function ownerNames(text: string) {
  return [
    ...new Set(
      text
        .split(/[、,，]/)
        .map((name) => name.trim())
        .filter(Boolean),
    ),
  ];
}

type OwnerProps = { value: string; onChange: (value: string) => void };

export function OwnerField({ value, onChange, onClose }: OwnerProps & { onClose?: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const inline = !!onClose;
  useLayoutEffect(() => {
    if (inline) input.current?.focus({ preventScroll: true });
  }, [inline]);
  return (
    <KalosCombobox
      ref={input}
      label={inline ? undefined : "负责人"}
      aria-label={inline ? "搜索负责人" : undefined}
      className={inline ? undefined : "[&>label]:pl-0 [&>label]:text-inherit"}
      placeholder="搜索负责人"
      emptyText="未找到负责人"
      options={owners}
      defaultOpen={inline}
      onOpenChange={(open) => {
        if (!open) onClose?.();
      }}
      value={ownerNames(value)}
      onChange={(names) => onChange(names.join("、"))}
    />
  );
}

function OwnerEditor({ value, onChange }: OwnerProps) {
  const [draft, setDraft] = useState(value);
  return (
    <div
      className={"crm-owner-editor " + usePortalClass()}
      onMouseDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <OwnerField value={draft} onChange={setDraft} onClose={() => onChange(draft)} />
    </div>
  );
}

export function OwnerCell({
  value,
  onChange,
  editing,
  onEdit,
}: OwnerProps & { editing: boolean; onEdit: () => void }) {
  const names = ownerNames(value);
  const button = useRef<HTMLButtonElement>(null);
  const [limit, setLimit] = useState(names.length);
  const visible = Math.max(1, Math.min(limit, names.length));

  useLayoutEffect(() => {
    const root = button.current;
    if (!root || names.length < 2) return;
    const people = Array.from(root.querySelectorAll<HTMLElement>(".crm-person"));
    const count = root.querySelector<HTMLElement>(".crm-owner-count")!;
    const arrow = root.querySelector("svg")!;
    const measure = () => {
      const style = getComputedStyle(root);
      const gap = parseFloat(style.columnGap);
      const available =
        root.getBoundingClientRect().width -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight) -
        arrow.getBoundingClientRect().width;
      if (available <= 0) return;
      const summary = count.getBoundingClientRect().width + gap;
      let used = 0;
      let fit = 0;
      for (const person of people) {
        used += person.getBoundingClientRect().width + gap;
        if (used + (fit + 1 < people.length ? summary : 0) > available) break;
        fit++;
      }
      setLimit(Math.max(1, fit));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    people.forEach((person) => observer.observe(person));
    observer.observe(count);
    return () => observer.disconnect();
  }, [value, names.length]);
  return (
    <>
      <button
        type="button"
        ref={button}
        className="crm-owners"
        tabIndex={-1}
        aria-label={"负责人：" + (value || "未分配")}
        aria-haspopup="listbox"
        aria-expanded={editing}
        title={value || "选择负责人"}
        onClick={(event) => {
          if (!event.shiftKey) onEdit();
        }}
      >
        {names.map((name, index) => {
          const src = owners.find((owner) => owner.value === name)?.avatar;
          return (
            <span className="crm-person" key={name} aria-hidden={index >= visible}>
              <span
                className="crm-avatar"
                aria-hidden
                style={src ? { backgroundImage: "url(" + src + ")" } : undefined}
              >
                {src ? null : name.slice(0, 1)}
              </span>
              <span>{name}</span>
            </span>
          );
        })}
        {names.length > 1 && (
          <span className="crm-owner-count" aria-hidden={visible >= names.length}>
            +{names.length - visible}
          </span>
        )}
        <ChevronDown size={12} />
      </button>
      {editing && <OwnerEditor value={value} onChange={onChange} />}
    </>
  );
}
