"use client";

import { TableTagSelect } from "@/components/ui/kalos-table-tag-select";
import { Checkbox } from "@/components/ui/checkbox";
import { controlStyles } from "@/components/ui/kalos-styles";
import { KalosTableView, type TableCheckProps } from "@/components/ui/kalos-table-view";
import type { KalosTableProps } from "@/components/ui/kalos-table-model";

export type { KalosTableProps, KalosTableColumn, KalosTableRow, KalosTableTone } from "@/components/ui/kalos-table-model";

function TableCheck({ label, checked, indeterminate, onChange }: TableCheckProps) {
  return <Checkbox aria-label={label} checked={checked} indeterminate={indeterminate} onCheckedChange={onChange} className={controlStyles.checkbox} />;
}

export function KalosTable(props: KalosTableProps) {
  return <KalosTableView {...props} Check={TableCheck} TagSelect={TableTagSelect} />;
}
