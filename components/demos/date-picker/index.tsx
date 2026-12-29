"use client";

import "../surface.css";
import "../picker.css";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { KalosDatePicker } from "@/registry/kalos/kalos-date-picker";
import { controlStyles } from "@/components/ui/kalos-styles";
import { cn } from "cn";
const today = new Date(2026, 10, 13);
const weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

export function DatePickerDemo() {
  const [start, setStart] = useState<Date | null>(new Date(2026, 10, 16));
  const [end, setEnd] = useState<Date | null>(null);
  return <Card className={cn(controlStyles.formCard, "picker-demo-card")}><CardContent><FieldGroup>
    <KalosDatePicker label="首次发送" value={start} onChange={setStart} min={today} today={today} isDateDisabled={weekend} hint="仅工作日可选" />
    <KalosDatePicker label="截止日期" optional value={end} onChange={setEnd} min={start ?? today} today={today} placeholder="持续发送" />
  </FieldGroup></CardContent></Card>;
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-date-picker">
      <DatePickerDemo />
    </div>
  );
}
