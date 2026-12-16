"use client";

import { Filter } from "lucide-react";
import { controlStyles } from "@/components/ui/kalos-styles";
import { Select, SelectTrigger, SelectContent, SelectGroup, SelectItem } from "@/components/ui/select";
import { cn } from "cn";
import { slidingHighlightClasses, useSlidingHighlight } from "@/components/ui/kalos-highlight";
import type { KalosTableProps, KalosTableTone } from "@/components/ui/kalos-table-model";

export type TableTagSelectProps = { ownerId: string; label: string; value: string; options: string[]; tagTones: NonNullable<KalosTableProps["tagTones"]>; open: boolean; onOpenChange: (open: boolean) => void; onChange: (value: string) => void; kind?: "cell" | "filter"; optionLabels?: Record<string, string> };

const tones: Record<KalosTableTone, string> = {
  gray: controlStyles.tableTagGray, violet: controlStyles.tableTagViolet, pink: controlStyles.tableTagPink,
  blue: controlStyles.tableTagBlue, green: controlStyles.tableTagGreen, amber: controlStyles.tableTagAmber,
};

export function TableTag({ value, tagTones }: Pick<TableTagSelectProps, "value" | "tagTones">) {
  return value ? <span className={cn(controlStyles.tableTag, tones[tagTones[value] ?? "gray"])}><span data-table-text className={controlStyles.tableText}>{value}</span></span> : null;
}

export function TableTagSelect({ ownerId, label, value, options, tagTones, open, onOpenChange, onChange, kind = "cell", optionLabels }: TableTagSelectProps) {
  const highlight = useSlidingHighlight('[role="option"]', '[role="option"][data-highlighted], [role="option"][data-selected]', true);
  return <Select items={options.map(option => ({ value: option, label: optionLabels?.[option] ?? option }))} value={value || null} open={open} onOpenChange={onOpenChange} onValueChange={next => { if (next !== null) onChange(next); }}>
    <SelectTrigger aria-label={label} tabIndex={kind === "filter" ? 0 : -1} data-filtered={kind === "filter" && value !== "0" || undefined} className={kind === "filter" ? controlStyles.tableFilterTrigger : controlStyles.tableTagTrigger}>{kind === "filter" ? <Filter aria-hidden /> : <TableTag value={value} tagTones={tagTones} />}</SelectTrigger>
    <SelectContent onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()} data-table-owner={ownerId} ref={highlight} align="start" alignItemWithTrigger={false} finalFocus={kind === "filter" ? undefined : false} className={cn(slidingHighlightClasses, controlStyles.selectMenu, kind === "filter" ? controlStyles.tableFilterMenu : controlStyles.tableTagMenu)}>
      <SelectGroup>{options.map(option => <SelectItem key={option} value={option}>{kind === "filter" ? optionLabels?.[option] ?? option : <TableTag value={option} tagTones={tagTones} />}</SelectItem>)}</SelectGroup>
    </SelectContent>
  </Select>;
}
