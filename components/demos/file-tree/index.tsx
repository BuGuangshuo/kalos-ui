"use client";

import "../surface.css";
import { useRef, useState } from "react";
import { KalosFileTree, KalosFileTreeFile, KalosFileTreeFolder } from "@/registry/kalos/kalos-file-tree";

type TreeNode = { value: string; name: string; type: "file" | "folder"; children?: TreeNode[] };

const folder = (value: string, name: string, children: TreeNode[]): TreeNode => ({ value, name, type: "folder", children });
const file = (value: string, name: string): TreeNode => ({ value, name, type: "file" });

const initial: TreeNode[] = [
  folder("app", "app", [
    folder("components", "components", [file("file-tree", "file-tree.tsx"), file("button", "button.tsx")]),
    file("page", "page.tsx"),
    file("styles", "globals.css"),
  ]),
  folder("public", "public", [file("logo", "logo.svg"), file("grid", "grid.svg")]),
  file("package", "package.json"),
  file("readme", "README.md"),
];

// 按 value 找到节点并替换；change 返回 null 表示删除。
function update(nodes: TreeNode[], value: string, change: (node: TreeNode) => TreeNode | null): TreeNode[] {
  return nodes.flatMap((node) => {
    if (node.value === value) {
      const next = change(node);
      return next ? [next] : [];
    }
    return [node.children ? { ...node, children: update(node.children, value, change) } : node];
  });
}

// 把节点从原位置摘出，再插入目标层级（parent 为 null 表示根层级）的 index 位置。
function move(nodes: TreeNode[], value: string, parent: string | null, index: number): TreeNode[] {
  let picked: TreeNode | null = null;
  const without = update(nodes, value, (node) => {
    picked = node;
    return null;
  });
  const moved = picked as TreeNode | null;
  if (!moved) return nodes;
  if (parent === null) return [...without.slice(0, index), moved, ...without.slice(index)];
  return update(without, parent, (node) => {
    const children = node.children ?? [];
    return { ...node, children: [...children.slice(0, index), moved, ...children.slice(index)] };
  });
}

function renderNodes(nodes: TreeNode[]) {
  return nodes.map((node) =>
    node.type === "folder" ? (
      <KalosFileTreeFolder key={node.value} value={node.value} name={node.name}>
        {renderNodes(node.children ?? [])}
      </KalosFileTreeFolder>
    ) : (
      <KalosFileTreeFile key={node.value} value={node.value} name={node.name} />
    ),
  );
}

export function FileTreeDemo() {
  const [nodes, setNodes] = useState(initial);
  const count = useRef(0);

  return (
    <div className="w-full max-w-xs p-2">
      <KalosFileTree
        editable
        defaultValue="file-tree"
        defaultExpandedIds={["app", "components"]}
        ariaLabel="项目文件"
        onAdd={(parent, type) => {
          const value = `new-${++count.current}`;
          const created: TreeNode = type === "folder" ? folder(value, "新文件夹", []) : file(value, "未命名.tsx");
          setNodes((current) => update(current, parent, (node) => ({ ...node, children: [...(node.children ?? []), created] })));
          return value;
        }}
        onRename={(value, name) => setNodes((current) => update(current, value, (node) => ({ ...node, name })))}
        onDelete={(value) => setNodes((current) => update(current, value, () => null))}
        onMove={(value, parent, index) => setNodes((current) => move(current, value, parent, index))}
      >
        {renderNodes(nodes)}
      </KalosFileTree>
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-file-tree">
      <FileTreeDemo />
    </div>
  );
}
