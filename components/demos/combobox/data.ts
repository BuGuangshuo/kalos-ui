import { portraits } from "../portraits.ts";
import type { KalosComboboxOption } from "@/registry/kalos/kalos-combobox";

export const reviewers = [
  { value: "chen", label: "陈晓", hint: "产品设计师", avatar: portraits.chen, group: "设计", keywords: ["chen xiao"] },
  { value: "lin", label: "林悦", hint: "设计负责人", avatar: portraits.lin, group: "设计", keywords: ["lin yue"] },
  { value: "zhou", label: "周宁", hint: "品牌设计师", avatar: portraits.zhou, group: "设计" },
  { value: "gu", label: "顾言", hint: "前端工程师", avatar: portraits.gu, group: "研发", keywords: ["frontend"] },
  { value: "shen", label: "沈澄", hint: "后端工程师", avatar: portraits.shen, group: "研发" },
  { value: "he", label: "何川", hint: "移动端工程师", avatar: portraits.he, group: "研发" },
  { value: "lu", label: "陆遥", hint: "质量工程师", avatar: portraits.lu, group: "研发" },
  { value: "jiang", label: "江月", hint: "产品经理", avatar: portraits.jiang, group: "产品" },
  { value: "su", label: "苏晴", hint: "数据分析师", avatar: portraits.su, group: "产品" },
  { value: "wen", label: "温书", hint: "产品运营", avatar: portraits.wen, group: "产品" },
] satisfies KalosComboboxOption[];
