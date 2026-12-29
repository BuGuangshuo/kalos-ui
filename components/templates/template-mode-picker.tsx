"use client";

import { Menu } from "@base-ui/react/menu";
import { ArrowUpFromLine, ChevronDown, CircleAlert, Database, FileUp, GitBranch, History, Inbox, LoaderCircle, MessageCircle, Mic, Monitor, WifiOff } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { DropdownItemContent, dropdownPanelClass, useDropdownHighlight } from "@/components/ui/kalos-dropdown-menu-shared";
import { controlStyles } from "@/components/ui/kalos-styles";
import { previewModeLabels, type TemplatePreviewMode } from "@/lib/template-preview-modes";
import styles from "./template-mode-picker.module.css";

const icons = {
  data: Database, loading: LoaderCircle, empty: Inbox, live: MessageCircle, decision: GitBranch,
  scrolled: ArrowUpFromLine, offline: WifiOff, uploading: FileUp, dictating: Mic, away: History, error: CircleAlert,
};

function FloatingTrigger({ label, close }: { label: string; close: () => void }) {
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number } | null>(null);
  const moved = useRef(false);

  function move(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!moved.current && Math.hypot(dx, dy) < 5) return;
    if (!moved.current) close();
    moved.current = true;
    const button = event.currentTarget;
    button.style.setProperty("--orb-left", `${start.left + dx}px`);
    button.style.setProperty("--orb-top", `${start.top + dy}px`);
  }

  return <Menu.Trigger className={styles.orb} aria-label={label} title={label}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return;
      // Open on click after a tap. A captured drag must never open the menu.
      event.preventBaseUIHandler();
      const button = event.currentTarget;
      const { left, top } = button.getBoundingClientRect();
      drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left, top };
      moved.current = false;
      button.setPointerCapture(event.pointerId);
    }}
    onMouseDown={event => event.preventBaseUIHandler()}
    onPointerMove={move}
    onLostPointerCapture={event => {
      if (drag.current?.id === event.pointerId) drag.current = null;
    }}
    onClick={event => {
      if (moved.current && event.detail !== 0) event.preventBaseUIHandler();
      moved.current = false;
    }}
  ><Monitor aria-hidden="true" size={17} /></Menu.Trigger>;
}

export function TemplateModePicker({ mode, modes, onChange, floating = false }: {
  mode: TemplatePreviewMode;
  modes: readonly TemplatePreviewMode[];
  onChange: (mode: TemplatePreviewMode) => void;
  floating?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const highlight = useDropdownHighlight();
  if (modes.length < 2) return null;
  const label = `预览状态，当前为 ${previewModeLabels[mode]}`;
  const Icon = icons[mode];
  return <Menu.Root modal={false} open={open} onOpenChange={setOpen}>
    {floating ? <FloatingTrigger label={label} close={() => setOpen(false)} /> : (
      <Menu.Trigger className={styles.picker} aria-label={label}>
        <Icon size={15} aria-hidden="true" />
        <span className={styles.field}>状态</span>
        <span lang="en">{previewModeLabels[mode]}</span>
        <ChevronDown size={13} aria-hidden="true" />
      </Menu.Trigger>
    )}
    <Menu.Portal>
      <Menu.Positioner side={floating ? "top" : "bottom"} align={floating ? "end" : "start"} sideOffset={6} collisionPadding={8} className={controlStyles.dropdownPositioner}>
        <Menu.Popup aria-label="预览状态" ref={highlight} className={`${dropdownPanelClass()} ${controlStyles.popoverMotion} ${styles.menu}`}>
          <Menu.RadioGroup value={mode} onValueChange={onChange}>
            {modes.map(value => {
              const ItemIcon = icons[value];
              return <Menu.RadioItem key={value} value={value} closeOnClick lang="en" data-kalos-menu-item="" className={controlStyles.dropdownItem}>
                <DropdownItemContent item={{ value, label: previewModeLabels[value], icon: <ItemIcon />, checked: mode === value }} />
              </Menu.RadioItem>;
            })}
          </Menu.RadioGroup>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>;
}
