import {
  Copy,
  Download,
  ExternalLink,
  Folder,
  FolderInput,
  Link2,
  MoreHorizontal,
  Star,
  Trash2,
} from "lucide-react";
import { KalosDropdownMenu } from "@/registry/kalos/kalos-dropdown-menu";
import { tableLink } from "@/components/ui/kalos-table-model";
import { controlStyles } from "@/components/ui/kalos-styles";
import { useFrame } from "../ai-chat-shell/app-shell";
import { RecordDialog } from "./create";
import { website, type Row, type View } from "./data";

function exportRecord(view: View, row: Row) {
  const fields = Object.fromEntries(view.columns.map((col, i) => [col.label, row.cells[i]]));
  const file = new Blob([JSON.stringify(fields, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = (row.cells[0] || view.entity) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function RowActions({
  row,
  view,
  onSave,
  onDuplicate,
  onDelete,
}: {
  row: Row;
  view: View;
  onSave: (row: Row) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { notify } = useFrame();
  const url = tableLink(website(row, view));
  const target = view.columns.findIndex((col) => col.options);
  const name = row.cells[0] || view.entity;
  return (
    <div className={controlStyles.tableActions}>
      <div className="flex items-center">
        <RecordDialog view={view} row={row} onSave={(cells) => onSave({ ...row, cells })} />
        <KalosDropdownMenu
          trigger={<MoreHorizontal />}
          triggerProps={{ variant: "ghost", size: "icon", "aria-label": name + "的更多操作" }}
          align="end"
          items={[
            {
              value: "open",
              label: "打开网站",
              icon: <ExternalLink />,
              disabled: !url,
              onSelect: () => {
                if (url) window.open(url, "_blank", "noopener,noreferrer");
              },
            },
            {
              value: "duplicate",
              label: "创建副本",
              icon: <Copy />,
              onSelect: () => {
                onDuplicate();
                notify("已创建副本");
              },
            },
            {
              value: "copy",
              label: "复制链接",
              icon: <Link2 />,
              disabled: !url,
              onSelect: async () => {
                if (!url) return;
                try {
                  await navigator.clipboard.writeText(url);
                  notify("链接已复制");
                } catch {
                  notify("复制失败，请重试");
                }
              },
            },
            {
              value: "move",
              label: "移动到",
              icon: <FolderInput />,
              divider: true,
              submenu: Object.keys(view.columns[target].options ?? {}).map((label) => ({
                value: label,
                label,
                icon: <Folder />,
                disabled: row.cells[target] === label,
                onSelect: () => {
                  onSave({ ...row, cells: row.cells.map((value, i) => (i === target ? label : value)) });
                  notify("已移动到 " + label);
                },
              })),
            },
            {
              value: "star",
              label: "收藏",
              icon: <Star />,
              type: "checkbox",
              checked: !!row.starred,
              keepOpen: true,
              onSelect: () => onSave({ ...row, starred: !row.starred }),
            },
            { value: "export", label: "导出记录", icon: <Download />, onSelect: () => exportRecord(view, row) },
            {
              value: "delete",
              label: "删除记录",
              icon: <Trash2 />,
              divider: true,
              danger: true,
              onSelect: () => {
                onDelete();
                notify("记录已删除");
              },
            },
          ]}
        />
      </div>
    </div>
  );
}
