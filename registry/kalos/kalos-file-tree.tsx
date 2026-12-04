"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, FilePlus, Folder, FolderOpen, FolderPlus, Trash2 } from "lucide-react";
import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { EASE_OUT, SPRING_LAYOUT, SPRING_SWAP } from "@/components/ui/kalos-motion";
import { fileTypeIcon } from "@/components/ui/kalos-file-icons";
import { KalosSharedLayoutBg } from "@/components/ui/kalos-shared-layout-bg";
import { cn } from "@/lib/utils";

type FileTreeItem = {
  value: string;
  name: string;
  type: "file" | "folder";
  children?: FileTreeItem[];
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
};

export interface KalosFileTreeFolderProps {
  /** 唯一标识，用于选中状态与 expandedIds。 */
  value: string;
  /** 行内显示的名称。 */
  name: string;
  /** 替换默认的文件夹图标。 */
  icon?: ReactNode;
  /** 禁止选中和展开。 */
  disabled?: boolean;
  children?: ReactNode;
  /** 合并到该行的类名。 */
  className?: string;
}

export interface KalosFileTreeFileProps {
  /** 唯一标识，选中时传给 onValueChange。 */
  value: string;
  /** 行内显示的名称。 */
  name: string;
  /** 替换默认的文件图标。 */
  icon?: ReactNode;
  /** 禁止选中。 */
  disabled?: boolean;
  /** 合并到该行的类名。 */
  className?: string;
}

export type KalosFileTreeClassNames = {
  /** 树的根节点。 */
  tree?: string;
  /** 每一行文件或文件夹。 */
  item?: string;
  /** 行内的文件或文件夹图标。 */
  icon?: string;
  /** 行内的名称文字。 */
  label?: string;
};

export interface KalosFileTreeProps {
  children: ReactNode;
  /** 受控的选中项。 */
  value?: string | null;
  /** 非受控时的初始选中项，默认 null。 */
  defaultValue?: string | null;
  /** 选中文件或文件夹时调用。 */
  onValueChange?: (value: string) => void;
  /** 受控的已展开文件夹。 */
  expandedIds?: string[];
  /** 非受控时初始展开的文件夹，默认 []。 */
  defaultExpandedIds?: string[];
  /** 文件夹展开或收起时，传入全部展开项。 */
  onExpandedChange?: (expandedIds: string[]) => void;
  /** 树的可访问名称，默认“文件”。 */
  ariaLabel?: string;
  /** 每一层嵌套增加的左侧缩进，单位 px，默认 18。 */
  indent?: number;
  /** 合并到根节点的类名。 */
  className?: string;
  /** 分别指定树、行、图标和名称的类名。 */
  classNames?: KalosFileTreeClassNames;
  /** 开启可编辑模式：悬停文件夹出现添加按钮，双击或按 F2 重命名，默认 false。 */
  editable?: boolean;
  /** 在某个文件夹下新增文件或文件夹时调用。返回新项的 value 时，会展开该文件夹并让新项进入重命名。 */
  onAdd?: (parentValue: string, type: "file" | "folder") => string | void;
  /** 点击行上的删除按钮，或在行上按 Delete 时调用；删除后由使用方更新数据。 */
  onDelete?: (value: string) => void;
  /** 重命名提交时调用，名称已去除首尾空白；名称为空或未改变视为取消。 */
  onRename?: (value: string, name: string) => void;
  /** 可编辑模式下拖动行到新位置时调用。parentValue 为 null 表示根层级，index 是移除原项后在该层级中的位置。 */
  onMove?: (value: string, parentValue: string | null, index: number) => void;
}

type DropPosition = "before" | "inside" | "after";

type FlatItem = {
  item: FileTreeItem;
  depth: number;
  parentId: string | null;
  position: number;
  setSize: number;
};


const ROW_ENTER = { duration: 0.22, ease: EASE_OUT } as const;
const BRANCH_DRAW = { duration: 0.3, ease: EASE_OUT } as const;

// 行尾操作按钮：与行按钮同级，不嵌套在 treeitem 内。
const rowActionClass =
  "grid size-6 place-items-center rounded-full text-muted-foreground outline-none transition-[color,background-color] duration-150 hover:bg-background/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

type Located = { parentId: string | null; index: number; siblings: FileTreeItem[] };

function locate(items: FileTreeItem[], value: string, parentId: string | null = null): Located | null {
  for (let index = 0; index < items.length; index++) {
    const item = items[index];
    if (item.value === value) return { parentId, index, siblings: items };
    const found = item.children ? locate(item.children, value, item.value) : null;
    if (found) return found;
  }
  return null;
}

function findItem(items: FileTreeItem[], value: string): FileTreeItem | null {
  for (const item of items) {
    if (item.value === value) return item;
    const found = item.children ? findItem(item.children, value) : null;
    if (found) return found;
  }
  return null;
}

function containsItem(item: FileTreeItem, value: string): boolean {
  return item.children?.some((child) => child.value === value || containsItem(child, value)) ?? false;
}

// 把“拖到某行的上方、内部或下方”换算成目标层级与位置（index 为移除原项后的位置）。
// 放进自身或其子孙、或位置没有变化时返回 null。
function resolveDrop(
  items: FileTreeItem[],
  dragged: string,
  target: string,
  position: DropPosition,
): { parentId: string | null; index: number } | null {
  if (dragged === target) return null;
  const source = findItem(items, dragged);
  const targetItem = findItem(items, target);
  const origin = locate(items, dragged);
  const destination = locate(items, target);
  if (!source || !targetItem || !origin || !destination || containsItem(source, target)) return null;

  let result: { parentId: string | null; index: number };
  if (position === "inside") {
    if (targetItem.type !== "folder") return null;
    const count = (targetItem.children?.length ?? 0) - (origin.parentId === target ? 1 : 0);
    result = { parentId: target, index: count };
  } else {
    const siblings = destination.siblings.filter((sibling) => sibling.value !== dragged);
    const at = siblings.findIndex((sibling) => sibling.value === target);
    result = { parentId: destination.parentId, index: at + (position === "after" ? 1 : 0) };
  }
  return result.parentId === origin.parentId && result.index === origin.index ? null : result;
}

function flattenItems(
  items: FileTreeItem[],
  expanded: ReadonlySet<string>,
  depth = 0,
  parentId: string | null = null,
): FlatItem[] {
  return items.flatMap((item, index) => {
    const row = { item, depth, parentId, position: index + 1, setSize: items.length };
    if (item.type !== "folder" || !expanded.has(item.value) || !item.children?.length) return [row];
    return [row, ...flattenItems(item.children, expanded, depth + 1, item.value)];
  });
}

function itemsFromChildren(children: ReactNode): FileTreeItem[] {
  const items: FileTreeItem[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment) {
      items.push(...itemsFromChildren((child.props as { children?: ReactNode }).children));
      return;
    }
    if (child.type === KalosFileTreeFolder) {
      const props = child.props as KalosFileTreeFolderProps;
      items.push({
        value: props.value,
        name: props.name,
        type: "folder",
        icon: props.icon,
        disabled: props.disabled,
        className: props.className,
        children: itemsFromChildren(props.children),
      });
      return;
    }
    if (child.type === KalosFileTreeFile) {
      const props = child.props as KalosFileTreeFileProps;
      items.push({
        value: props.value,
        name: props.name,
        type: "file",
        icon: props.icon,
        disabled: props.disabled,
        className: props.className,
      });
    }
  });
  return items;
}

function DefaultIcon({ item, open }: { item: FileTreeItem; open: boolean }) {
  if (item.type === "file") return fileTypeIcon(item.name);
  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={open ? "open" : "closed"}
        initial={{ opacity: 0, scale: 0.75, rotate: open ? -8 : 8 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        exit={{ opacity: 0, scale: 0.75, rotate: open ? 8 : -8 }}
        transition={SPRING_SWAP}
        className="absolute inset-0 grid place-items-center"
      >
        {open ? <FolderOpen className="size-4" /> : <Folder className="size-4" />}
      </motion.span>
    </AnimatePresence>
  );
}

function InlineNameInput({
  initial,
  type,
  onCommit,
  onCancel,
  onDraftChange,
  className,
}: {
  initial: string;
  type: "file" | "folder";
  onCommit: (name: string) => void;
  onCancel: () => void;
  /** 输入过程中每次变化都会调用，用于实时更新名称前的图标。 */
  onDraftChange?: (name: string) => void;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  // 提交或取消后输入框随即卸载，这里防止失焦再触发一次。
  const settled = useRef(false);

  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    input.focus();
    // 文件默认只选中扩展名之前的部分，方便直接改名。
    const dot = type === "file" ? initial.lastIndexOf(".") : -1;
    input.setSelectionRange(0, dot > 0 ? dot : initial.length);
  }, [initial, type]);

  const settle = (commit: boolean, value: string) => {
    if (settled.current) return;
    settled.current = true;
    if (commit) onCommit(value);
    else onCancel();
  };

  return (
    <input
      ref={ref}
      defaultValue={initial}
      aria-label="名称"
      spellCheck={false}
      autoComplete="off"
      onChange={(event) => onDraftChange?.(event.currentTarget.value)}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        // 输入过程中的按键不触发树的键盘导航。
        event.stopPropagation();
        if (event.key === "Enter") {
          event.preventDefault();
          settle(true, event.currentTarget.value);
        } else if (event.key === "Escape") {
          event.preventDefault();
          settle(false, "");
        }
      }}
      onBlur={(event) => settle(true, event.currentTarget.value)}
      className={cn(
        "relative z-10 h-7 min-w-0 flex-1 rounded-[7px] border-0 bg-card px-2 text-[13px] leading-5 text-foreground outline-none",
        "shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_28%,transparent),0_1px_2px_color-mix(in_srgb,var(--foreground)_6%,transparent)]",
        className,
      )}
    />
  );
}

// 声明式部件：由 KalosFileTree 读取并展平，自身不渲染任何内容。
export function KalosFileTreeFolder(props: KalosFileTreeFolderProps) {
  void props;
  return null;
}

export function KalosFileTreeFile(props: KalosFileTreeFileProps) {
  void props;
  return null;
}

export function KalosFileTree({
  children,
  value,
  defaultValue = null,
  onValueChange,
  expandedIds,
  defaultExpandedIds = [],
  onExpandedChange,
  ariaLabel = "文件",
  indent = 18,
  className,
  classNames,
  editable = false,
  onAdd,
  onDelete,
  onRename,
  onMove,
}: KalosFileTreeProps) {
  // 正在重命名的行；同一时间只有一行处于编辑状态。
  const [editingId, setEditingId] = useState<string | null>(null);
  // 重命名过程中输入框的实时内容，用于按后缀实时切换名称前的图标。
  const [draftName, setDraftName] = useState<string | null>(null);
  // 拖拽：被拖动的行，以及当前悬停的落点（目标行与上、中、下位置）。
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: string; position: DropPosition } | null>(null);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalExpandedIds, setInternalExpandedIds] = useState(defaultExpandedIds);
  const [focusedId, setFocusedId] = useState<string | null>(value ?? defaultValue);
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const selectedId = value === undefined ? internalValue : value;
  const currentExpandedIds = expandedIds ?? internalExpandedIds;
  const expanded = useMemo(() => new Set(currentExpandedIds), [currentExpandedIds]);
  const items = useMemo(() => itemsFromChildren(children), [children]);
  const rows = useMemo(() => flattenItems(items, expanded), [expanded, items]);

  // 首次渲染以及收起后原焦点行消失时，保证仍有一行可以用 Tab 聚焦。
  const focusedRow =
    focusedId !== null && rows.some(({ item }) => item.value === focusedId)
      ? focusedId
      : (rows[0]?.item.value ?? null);
  if (focusedId !== focusedRow) setFocusedId(focusedRow);

  const focusRow = useCallback((id: string) => {
    setFocusedId(id);
    const row = rowRefs.current.get(id);
    if (row) row.focus();
    else requestAnimationFrame(() => rowRefs.current.get(id)?.focus());
  }, []);

  const selectItem = useCallback(
    (item: FileTreeItem) => {
      if (item.disabled) return;
      if (value === undefined) setInternalValue(item.value);
      onValueChange?.(item.value);
    },
    [onValueChange, value],
  );

  const setExpanded = useCallback(
    (next: string[]) => {
      if (expandedIds === undefined) setInternalExpandedIds(next);
      onExpandedChange?.(next);
    },
    [expandedIds, onExpandedChange],
  );

  const toggleFolder = useCallback(
    (id: string) => {
      const next = new Set(currentExpandedIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setExpanded(Array.from(next));
    },
    [currentExpandedIds, setExpanded],
  );

  const startEdit = useCallback(
    (item: FileTreeItem) => {
      if (!editable || item.disabled) return;
      setDraftName(item.name);
      setEditingId(item.value);
    },
    [editable],
  );

  // 提交或取消重命名，结束后焦点回到该行，键盘用户可以继续导航。
  const finishEdit = useCallback(
    (item: FileTreeItem, name: string, commit: boolean) => {
      setEditingId(null);
      setDraftName(null);
      const next = name.trim();
      if (commit && next && next !== item.name) onRename?.(item.value, next);
      requestAnimationFrame(() => rowRefs.current.get(item.value)?.focus());
    },
    [onRename],
  );

  // 在文件夹下新增文件或文件夹：先展开目标文件夹，使用方返回新项的 value 时让它直接进入重命名。
  const addInside = useCallback(
    (item: FileTreeItem, type: "file" | "folder") => {
      if (!editable || item.disabled || item.type !== "folder") return;
      const created = onAdd?.(item.value, type);
      if (!expanded.has(item.value)) setExpanded([...currentExpandedIds, item.value]);
      if (typeof created === "string") setEditingId(created);
    },
    [currentExpandedIds, editable, expanded, onAdd, setExpanded],
  );

  // 删除后焦点落到下一个同级或更浅层的行，没有则落到上一行，不会落到被删文件夹的子项上。
  const deleteItem = useCallback(
    (row: FlatItem) => {
      if (!editable || row.item.disabled) return;
      const index = rows.findIndex(({ item }) => item.value === row.item.value);
      const after = rows.slice(index + 1).find((candidate) => candidate.depth <= row.depth);
      const neighbour = after ?? rows[index - 1];
      if (editingId === row.item.value) {
        setEditingId(null);
        setDraftName(null);
      }
      onDelete?.(row.item.value);
      if (neighbour) focusRow(neighbour.item.value);
    },
    [editable, editingId, focusRow, onDelete, rows],
  );

  const endDrag = useCallback(() => {
    setDraggingId(null);
    setDropTarget(null);
  }, []);

  // 按指针在行内的纵向位置判断落点：文件夹上 25% 为上方、下 25% 为下方，中间为内部；文件只分上下两半。
  const handleDragOver = useCallback(
    (event: DragEvent<HTMLElement>, row: FlatItem) => {
      if (!editable || !draggingId) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      const ratio = (event.clientY - bounds.top) / bounds.height;
      const position: DropPosition =
        row.item.type === "folder" ? (ratio < 0.25 ? "before" : ratio > 0.75 ? "after" : "inside") : ratio < 0.5 ? "before" : "after";
      // 不允许的落点（自身、子孙、位置不变）不阻止默认行为，浏览器会显示禁止光标。
      if (!resolveDrop(items, draggingId, row.item.value, position) || row.item.disabled) {
        setDropTarget(null);
        return;
      }
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      setDropTarget((current) => (current?.id === row.item.value && current.position === position ? current : { id: row.item.value, position }));
    },
    [draggingId, editable, items],
  );

  const handleDrop = useCallback(
    (event: DragEvent<HTMLElement>, row: FlatItem) => {
      event.preventDefault();
      const target = dropTarget;
      const dragged = draggingId;
      endDrag();
      if (!editable || !dragged || !target || target.id !== row.item.value) return;
      const result = resolveDrop(items, dragged, target.id, target.position);
      if (!result) return;
      onMove?.(dragged, result.parentId, result.index);
      // 拖进收起的文件夹时顺带展开，让落点立刻可见。
      if (result.parentId && !expanded.has(result.parentId)) setExpanded([...currentExpandedIds, result.parentId]);
      requestAnimationFrame(() => rowRefs.current.get(dragged)?.focus());
    },
    [currentExpandedIds, dropTarget, draggingId, editable, endDrag, expanded, items, onMove, setExpanded],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, row: FlatItem) => {
      const index = rows.findIndex(({ item }) => item.value === row.item.value);
      const previous = rows[index - 1];
      const next = rows[index + 1];
      const first = rows[0];
      const last = rows[rows.length - 1];
      const isFolder = row.item.type === "folder";
      const isOpen = expanded.has(row.item.value);

      if (event.key === "ArrowDown" && next) {
        event.preventDefault();
        focusRow(next.item.value);
      } else if (event.key === "ArrowUp" && previous) {
        event.preventDefault();
        focusRow(previous.item.value);
      } else if (event.key === "Home" && first) {
        event.preventDefault();
        focusRow(first.item.value);
      } else if (event.key === "End" && last) {
        event.preventDefault();
        focusRow(last.item.value);
      } else if (event.key === "ArrowRight" && isFolder) {
        event.preventDefault();
        if (!isOpen && !row.item.disabled) toggleFolder(row.item.value);
        else if (next?.parentId === row.item.value) focusRow(next.item.value);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        if (isFolder && isOpen && !row.item.disabled) toggleFolder(row.item.value);
        else if (row.parentId) focusRow(row.parentId);
      } else if (event.key === "F2" && editable) {
        event.preventDefault();
        startEdit(row.item);
      } else if (event.key === "Delete" && editable) {
        event.preventDefault();
        deleteItem(row);
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (row.item.disabled) return;
        selectItem(row.item);
        if (isFolder) toggleFolder(row.item.value);
      }
    },
    [deleteItem, editable, expanded, focusRow, rows, selectItem, startEdit, toggleFolder],
  );

  return (
    <KalosSharedLayoutBg
      role="tree"
      aria-label={ariaLabel}
      aria-multiselectable="false"
      inset={0}
      pillClassName="rounded-full bg-muted"
      pillContainerClassName="inset-y-auto top-0 h-9"
      pillRadius={9999}
      className={cn("min-w-0", className, classNames?.tree)}
    >
      {rows.map((row) => {
        const isFolder = row.item.type === "folder";
        const isOpen = isFolder && expanded.has(row.item.value);
        const isSelected = selectedId === row.item.value;
        // 背景从该层级的缩进处开始，子级的背景比父级短。
        const rowStyle = { "--pill-offset": `${row.depth * indent}px` } as CSSProperties;

        // 重命名时整行换成 div，input 不能嵌在 button 里。
        if (editable && editingId === row.item.value) {
          return (
            <motion.div
              layout="position"
              key={row.item.value}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0, transition: ROW_ENTER }}
              style={rowStyle}
              transition={SPRING_LAYOUT}
            >
              <div
                role="treeitem"
                aria-level={row.depth + 1}
                aria-posinset={row.position}
                aria-setsize={row.setSize}
                aria-selected={isSelected}
                aria-expanded={isFolder ? isOpen : undefined}
                className={cn(
                  "relative flex h-9 w-full items-center gap-2 overflow-hidden rounded-full pr-2 text-[13px] leading-5 text-foreground",
                  classNames?.item,
                  row.item.className,
                )}
                style={{ paddingLeft: 12 + row.depth * indent }}
              >
                {row.depth > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-px bg-border/70"
                    style={{ left: 20 + (row.depth - 1) * indent }}
                  />
                ) : null}
                <span
                  aria-hidden="true"
                  style={{ transform: isOpen ? "rotate(90deg)" : undefined }}
                  className={cn("relative z-10 grid size-4 shrink-0 place-items-center", !isFolder && "opacity-0")}
                >
                  <ChevronRight className="size-3.5" />
                </span>
                <span
                  aria-hidden="true"
                  className={cn("relative z-10 grid size-4 shrink-0 place-items-center text-foreground", classNames?.icon)}
                >
                  {row.item.icon ?? (
                    <DefaultIcon
                      item={draftName !== null ? { ...row.item, name: draftName } : row.item}
                      open={isOpen}
                    />
                  )}
                </span>
                <InlineNameInput
                  initial={row.item.name}
                  type={row.item.type}
                  onDraftChange={setDraftName}
                  onCommit={(name) => finishEdit(row.item, name, true)}
                  onCancel={() => finishEdit(row.item, "", false)}
                  className={classNames?.label}
                />
              </div>
            </motion.div>
          );
        }

        return (
          <motion.div
            layout="position"
            key={row.item.value}
            initial={{ opacity: 0, y: -6 }}
            animate={{
              opacity: row.item.disabled ? 0.42 : 1,
              y: 0,
              transition: { ...ROW_ENTER, delay: Math.min(row.position * 0.025, 0.1) },
            }}
            transition={SPRING_LAYOUT}
            style={rowStyle}
            className={cn("group/row relative", draggingId === row.item.value && "opacity-40")}
            onDragOver={(event) => handleDragOver(event, row)}
            onDrop={(event) => handleDrop(event, row)}
          >
            {dropTarget?.id === row.item.value ? (
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute z-30",
                  dropTarget.position === "inside"
                    ? "inset-y-0 right-0 left-(--pill-offset) rounded-full bg-foreground/[0.06] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_28%,transparent)]"
                    : "right-3 left-[calc(var(--pill-offset)+12px)] h-0.5 rounded-full bg-foreground/60",
                  dropTarget.position === "before" && "top-0",
                  dropTarget.position === "after" && "bottom-0",
                )}
              />
            ) : null}
            <button
              draggable={editable && !row.item.disabled}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", row.item.value);
                setDraggingId(row.item.value);
              }}
              onDragEnd={endDrag}
              ref={(node) => {
                if (node) rowRefs.current.set(row.item.value, node);
                else rowRefs.current.delete(row.item.value);
              }}
              type="button"
              role="treeitem"
              aria-level={row.depth + 1}
              aria-posinset={row.position}
              aria-setsize={row.setSize}
              aria-selected={isSelected}
              aria-expanded={isFolder ? isOpen : undefined}
              aria-disabled={row.item.disabled || undefined}
              tabIndex={focusedRow === row.item.value ? 0 : -1}
              onFocus={() => setFocusedId(row.item.value)}
              onKeyDown={(event) => handleKeyDown(event, row)}
              onDoubleClick={() => startEdit(row.item)}
              onClick={() => {
                if (row.item.disabled) return;
                selectItem(row.item);
                if (isFolder) toggleFolder(row.item.value);
              }}
              className={cn(
                "group/file-tree relative flex h-9 w-full items-center gap-2 overflow-hidden rounded-full pr-3 text-left text-[13px] leading-5 text-muted-foreground outline-none",
                "transition-colors hover:text-foreground",
                "aria-disabled:cursor-not-allowed",
                isSelected &&
                  "font-medium text-foreground before:absolute before:inset-y-0 before:right-0 before:left-(--pill-offset) before:rounded-full before:bg-muted",
                classNames?.item,
                row.item.className,
              )}
              style={{ paddingLeft: 12 + row.depth * indent }}
            >
              {row.depth > 0 ? (
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0, scaleY: 0 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  transition={BRANCH_DRAW}
                  className="absolute top-0 bottom-0 w-px origin-top bg-border/70"
                  style={{ left: 20 + (row.depth - 1) * indent }}
                />
              ) : null}

              <motion.span
                aria-hidden="true"
                animate={{ rotate: isOpen ? 90 : 0 }}
                transition={SPRING_SWAP}
                className={cn("relative z-10 grid size-4 shrink-0 place-items-center", !isFolder && "opacity-0")}
              >
                <ChevronRight className="size-3.5" />
              </motion.span>

              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors group-hover/file-tree:text-foreground",
                  isFolder && isOpen && "text-foreground",
                  classNames?.icon,
                )}
              >
                {row.item.icon ?? <DefaultIcon item={row.item} open={isOpen} />}
              </span>

              <span className={cn("relative z-10 min-w-0 flex-1 truncate", classNames?.label)}>
                {row.item.name}
              </span>
            </button>

            {editable && !row.item.disabled && editingId !== row.item.value ? (
              <div className="absolute top-1/2 right-2 z-20 flex -translate-y-1/2 items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover/row:opacity-100">
                {isFolder ? (
                  <>
                    <button type="button" tabIndex={-1} aria-label={`在 ${row.item.name} 中新建文件`} onClick={() => addInside(row.item, "file")} className={rowActionClass}>
                      <FilePlus className="size-3.5" />
                    </button>
                    <button type="button" tabIndex={-1} aria-label={`在 ${row.item.name} 中新建文件夹`} onClick={() => addInside(row.item, "folder")} className={rowActionClass}>
                      <FolderPlus className="size-3.5" />
                    </button>
                  </>
                ) : null}
                <button type="button" tabIndex={-1} aria-label={`删除 ${row.item.name}`} onClick={() => deleteItem(row)} className={rowActionClass}>
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ) : null}
          </motion.div>
        );
      })}
    </KalosSharedLayoutBg>
  );
}
