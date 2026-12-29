export function comboboxExample() {
  return `"use client";

import { useState } from "react";
import { KalosCombobox, type KalosComboboxOption } from "@/components/ui/kalos-combobox";

const reviewers: KalosComboboxOption[] = [
  { value: "chen", label: "陈晓", hint: "产品设计师", avatar: true, group: "设计" },
  { value: "lin", label: "林悦", hint: "设计负责人", avatar: true, group: "设计" },
  { value: "gu", label: "顾言", hint: "前端工程师", avatar: true, group: "研发", keywords: ["frontend"] },
  { value: "jiang", label: "江月", hint: "产品经理", avatar: true, group: "产品" },
];

export function Reviewers() {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <KalosCombobox
      label="审阅人"
      name="reviewers"
      placeholder="添加审阅人…"
      options={reviewers}
      value={selected}
      onChange={setSelected}
      maxVisibleTags={4}
      creatable
      createLabel={text => \`添加“\${text}”\`}
    />
  );
}`;
}
