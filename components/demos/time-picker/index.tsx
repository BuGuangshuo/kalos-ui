"use client";

import "../surface.css";
import "../picker.css";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { KalosTimePicker } from "@/registry/kalos/kalos-time-picker";
import { controlStyles } from "@/components/ui/kalos-styles";
import { cn } from "cn";

export function TimePickerDemo() {
  const [start, setStart] = useState<string | null>("09:30");
  const [end, setEnd] = useState<string | null>(null);
  return <Card className={cn(controlStyles.formCard, "picker-demo-card")}><CardContent><FieldGroup>
    <KalosTimePicker label="发送时间" value={start} onChange={setStart} min="09:00" max="18:00" step={15} hint="可选 09:00–18:00" />
    <KalosTimePicker label="最晚发送" optional value={end} onChange={setEnd} min={start ?? "09:00"} step={30} placeholder="不限时间" />
  </FieldGroup></CardContent></Card>;
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-time-picker">
      <TimePickerDemo />
    </div>
  );
}
