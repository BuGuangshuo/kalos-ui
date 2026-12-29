"use client";

import "../surface.css";
import "../picker.css";
import { KalosDateRangePicker } from "@/registry/kalos/kalos-date-range-picker";

import { cn } from "cn";
const today = new Date(2026, 10, 13);

export function DateRangePickerDemo({ compact = false }: { compact?: boolean }) {
  return <div className={cn("range-picker-demo", compact && "range-picker-demo-compact")}><KalosDateRangePicker today={today} defaultOpen={!compact} inline={compact} /></div>;
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-date-range-picker">
      <DateRangePickerDemo />
    </div>
  );
}
