"use client";

import { Fragment, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { Icon } from "./icons";
import { ShellMenu, type MenuEntry } from "./menu";

export type Chat = { id: string; title: string; folder?: string; pinned?: boolean; unread?: boolean };
type Project = { name: string; pinned: boolean };
type Drag = { kind: "chat" | "folder"; id: string } | null;

function dragImage(event: DragEvent<HTMLElement>, label: string, done: () => void) {
  const row = event.currentTarget;
  const item = row.querySelector<HTMLElement>(".ac-item") ?? row;
  const look = getComputedStyle(item);
  const ghost = item.cloneNode(true) as HTMLElement;
  ghost.querySelector(".ac-folder-arrow")?.remove();
  Object.assign(ghost.style, {
    position: "fixed",
    top: "-1000px",
    left: "0",
    width: `${item.offsetWidth}px`,
    height: `${item.offsetHeight}px`,
    display: "flex",
    alignItems: "center",
    gap: look.gap,
    padding: look.padding,
    boxSizing: "border-box",
    borderRadius: "8px",
    background: getComputedStyle(row).getPropertyValue("--ac-card").trim() || "#ffffff",
    boxShadow: "none",
    font: look.font,
    color: look.color,
    whiteSpace: "nowrap",
    overflow: "hidden",
    pointerEvents: "none",
  });
  document.body.appendChild(ghost);
  const box = row.getBoundingClientRect();
  event.dataTransfer.setDragImage(ghost, Math.min(event.clientX - box.left, item.offsetWidth), event.clientY - box.top);
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", label);
  window.setTimeout(() => {
    ghost.remove();
    done();
  });
}

export function ChatTree({ chats: initialChats, projects: names, folderLabel = "项目", loose = true, collapsed, active, onOpen, onOpenProject, notify }: {
  chats: Chat[];
  projects: string[];
  folderLabel?: string;
  loose?: boolean;
  collapsed?: boolean;
  active?: string;
  onOpen: (chat: Chat) => void;
  onOpenProject: (name: string) => void;
  notify: (message: string) => void;
}) {
  const [chats, setChats] = useState(initialChats);
  const [projects, setProjects] = useState<Project[]>(() => names.map((name) => ({ name, pinned: false })));
  const [open, setOpen] = useState(() => new Set(names.slice(0, 1)));
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renamingFolder, setRenamingFolder] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag>(null);
  const [drop, setDrop] = useState<{ id: string; after: boolean } | null>(null);
  const [folderDrop, setFolderDrop] = useState<string | null>(null);
  const menuButtons = useRef(new Map<string, HTMLButtonElement>());

  const projectNames = projects.map((project) => project.name);
  const toggleFolder = (name: string, force?: boolean) =>
    setOpen((value) => {
      const next = new Set(value);
      if (force ?? !next.has(name)) next.add(name);
      else next.delete(name);
      return next;
    });
  const update = (id: string, patch: Partial<Chat>) => setChats((list) => list.map((chat) => (chat.id === id ? { ...chat, ...patch } : chat)));
  const togglePin = (chat: Chat) =>
    setChats((list) => {
      const rest = list.filter((item) => item.id !== chat.id);
      const moved = { ...chat, pinned: !chat.pinned };
      const at = moved.pinned ? rest.filter((item) => item.pinned).length : rest.findIndex((item) => !item.pinned);
      rest.splice(at < 0 ? rest.length : at, 0, moved);
      return rest;
    });
  const archive = (chat: Chat) => {
    setChats((list) => list.filter((item) => item.id !== chat.id));
    notify(`“${chat.title}”已归档`);
  };
  const copy = (text: string, message: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    notify(message);
  };
  const toggleProjectPin = (name: string) =>
    setProjects((list) => {
      const project = list.find((item) => item.name === name);
      if (!project) return list;
      const rest = list.filter((item) => item.name !== name);
      const moved = { ...project, pinned: !project.pinned };
      const at = moved.pinned ? rest.filter((item) => item.pinned).length : rest.findIndex((item) => !item.pinned);
      rest.splice(at < 0 ? rest.length : at, 0, moved);
      return rest;
    });
  const renameProject = (from: string, value: string) => {
    const name = value.trim();
    setRenamingFolder(null);
    if (!name || name === from || projectNames.includes(name)) return;
    setProjects((list) => list.map((project) => (project.name === from ? { ...project, name } : project)));
    setChats((list) => list.map((chat) => (chat.folder === from ? { ...chat, folder: name } : chat)));
    setOpen((value) => new Set([...value].map((item) => (item === from ? name : item))));
  };
  const resetDrag = () => {
    setDrag(null);
    setDrop(null);
    setFolderDrop(null);
  };
  const dropChat = (targetId: string, after: boolean) => {
    if (drag?.kind !== "chat" || drag.id === targetId) return;
    const movingId = drag.id;
    setChats((list) => {
      const moving = list.find((chat) => chat.id === movingId);
      const target = list.find((chat) => chat.id === targetId);
      if (!moving || !target) return list;
      const rest = list.filter((chat) => chat.id !== movingId);
      const at = rest.findIndex((chat) => chat.id === targetId) + (after ? 1 : 0);
      rest.splice(at, 0, { ...moving, pinned: target.pinned, folder: target.pinned ? moving.folder : target.folder });
      return rest;
    });
  };
  const dropIntoFolder = (name: string) => {
    if (drag?.kind !== "chat") return;
    const movingId = drag.id;
    setChats((list) => {
      const moving = list.find((chat) => chat.id === movingId);
      return moving ? [...list.filter((chat) => chat.id !== movingId), { ...moving, folder: name, pinned: false }] : list;
    });
    toggleFolder(name, true);
  };
  const moveFolder = (from: string, to: string, after: boolean) => {
    if (from === to) return;
    setProjects((list) => {
      const moving = list.find((project) => project.name === from);
      const target = list.find((project) => project.name === to);
      if (!moving || !target) return list;
      const rest = list.filter((project) => project.name !== from);
      rest.splice(rest.findIndex((project) => project.name === to) + (after ? 1 : 0), 0, { ...moving, pinned: target.pinned });
      return rest;
    });
  };

  const chatMenu = (chat: Chat): MenuEntry[] => [
    { label: "重命名", icon: "pencil", shortcut: "⌥⌘R", onSelect: () => setRenaming(chat.id) },
    { label: chat.pinned ? "取消置顶" : "置顶", icon: chat.pinned ? "unpin" : "pin", shortcut: "⌥⌘P", onSelect: () => togglePin(chat) },
    { label: chat.unread ? "标为已读" : "标为未读", icon: "view", shortcut: "⇧⌘U", onSelect: () => update(chat.id, { unread: !chat.unread }) },
    {
      label: "项目",
      icon: "folder",
      submenu: [
        ...projects.map(({ name }) => ({
          label: name,
          icon: "folderOpen" as const,
          checked: chat.folder === name,
          onSelect: () => {
            update(chat.id, { folder: name });
            if (!chat.pinned) toggleFolder(name, true);
          },
        })),
        { label: "不属于任何项目", divider: true, checked: !chat.folder, onSelect: () => update(chat.id, { folder: undefined }) },
      ],
    },
    {
      label: "分区",
      icon: "list",
      submenu: [
        { label: "置顶", icon: "pin", checked: !!chat.pinned, onSelect: () => !chat.pinned && togglePin(chat) },
        { label: "对话", icon: "chat", checked: !chat.pinned, onSelect: () => chat.pinned && togglePin(chat) },
      ],
    },
    { label: "分享", icon: "share", divider: true, onSelect: () => copy(`${location.origin}/chat/${chat.id}`, "已复制分享链接") },
    {
      label: "复制",
      icon: "copy",
      submenu: [
        { label: "复制链接", icon: "link", onSelect: () => copy(`${location.origin}/chat/${chat.id}`, "已复制链接") },
        { label: "复制为 Markdown", icon: "file", onSelect: () => copy(`# ${chat.title}`, "已复制为 Markdown") },
        { label: "复制对话 ID", icon: "copy", onSelect: () => copy(chat.id, "已复制对话 ID") },
      ],
    },
    { label: "在新窗口中打开", icon: "openWindow", divider: true, onSelect: () => notify("正在新窗口中打开") },
    { label: "归档", icon: "archive", shortcut: "⇧⌘A", divider: true, onSelect: () => archive(chat) },
  ];

  const folderMenu = (name: string, pinned: boolean): MenuEntry[] => {
    const inside = chats.filter((chat) => chat.folder === name);
    return [
      { label: pinned ? "取消置顶" : "置顶", icon: pinned ? "unpin" : "pin", onSelect: () => toggleProjectPin(name) },
      { label: "重命名", icon: "pencil", onSelect: () => setRenamingFolder(name) },
      {
        label: "分区",
        icon: "list",
        divider: true,
        submenu: [
          { label: "置顶", icon: "pin", checked: pinned, onSelect: () => !pinned && toggleProjectPin(name) },
          { label: "项目", icon: "folder", checked: !pinned, onSelect: () => pinned && toggleProjectPin(name) },
        ],
      },
      { label: "打开项目页面", icon: "folderOpen", onSelect: () => onOpenProject(name) },
      {
        label: "归档对话",
        icon: "archive",
        divider: true,
        onSelect: () => {
          setChats((list) => list.filter((chat) => chat.folder !== name));
          notify(inside.length ? `已归档 ${inside.length} 个对话` : "没有可归档的对话");
        },
      },
      {
        label: "移除项目",
        icon: "close",
        divider: true,
        onSelect: () => {
          setProjects((list) => list.filter((project) => project.name !== name));
          setChats((list) => list.map((chat) => (chat.folder === name ? { ...chat, folder: undefined } : chat)));
          notify(`“${name}”已移除`);
        },
      },
    ];
  };

  const shortcuts = (chat: Chat) => (event: KeyboardEvent) => {
    if (!event.metaKey || renaming) return;
    const action = event.altKey
      ? { KeyR: () => setRenaming(chat.id), KeyP: () => togglePin(chat) }[event.code]
      : event.shiftKey
        ? { KeyU: () => update(chat.id, { unread: !chat.unread }), KeyA: () => archive(chat) }[event.code]
        : undefined;
    if (action) {
      event.preventDefault();
      action();
    }
  };

  const tools = (key: string, label: string, pinned: boolean, items: MenuEntry[], onPin: () => void) => (
    <span className="ac-row-tools">
      <ShellMenu
        className="ac-menu-chat"
        align="start"
        items={items}
        open={menu === key}
        onOpenChange={(next) => setMenu(next ? key : null)}
        trigger={
          <button
            type="button"
            className="ac-row-tool"
            aria-label={`${label} 的选项`}
            ref={(element) => {
              if (element) menuButtons.current.set(key, element);
            }}
          >
            <Icon name="more" size={15} />
          </button>
        }
      />
      <button type="button" className="ac-row-tool ac-row-pin" aria-label={pinned ? `取消置顶 ${label}` : `置顶 ${label}`} aria-pressed={pinned} tabIndex={-1} onClick={onPin}>
        <Icon name={pinned ? "unpin" : "pin"} size={14} />
      </button>
    </span>
  );

  const chatRow = (chat: Chat, indent = false) => (
    <div
      key={chat.id}
      className="ac-chat-row"
      data-indent={indent || undefined}
      draggable={renaming !== chat.id}
      data-dragging={drag?.kind === "chat" && drag.id === chat.id ? "" : undefined}
      data-drop={drop?.id === chat.id && drag?.kind === "chat" && drag.id !== chat.id ? (drop.after ? "after" : "before") : undefined}
      data-menu={menu === chat.id ? "" : undefined}
      onKeyDown={shortcuts(chat)}
      onDragStart={(event) => dragImage(event, chat.title, () => setDrag({ kind: "chat", id: chat.id }))}
      onDragOver={(event) => {
        if (drag?.kind !== "chat") return;
        event.preventDefault();
        const box = event.currentTarget.getBoundingClientRect();
        const after = event.clientY > box.top + box.height / 2;
        if (drop?.id !== chat.id || drop.after !== after) setDrop({ id: chat.id, after });
      }}
      onDrop={(event) => {
        event.preventDefault();
        if (drop) dropChat(drop.id, drop.after);
        resetDrag();
      }}
      onDragEnd={resetDrag}
    >
      {renaming === chat.id ? (
        <input
          className="ac-rename"
          defaultValue={chat.title}
          aria-label="对话名称"
          autoFocus
          onFocus={(event) => event.currentTarget.select()}
          onBlur={(event) => {
            const title = event.currentTarget.value.trim();
            if (title) update(chat.id, { title });
            setRenaming(null);
            window.setTimeout(() => menuButtons.current.get(chat.id)?.closest(".ac-chat-row")?.querySelector<HTMLElement>(".ac-chat-link")?.focus({ preventScroll: true }));
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
            if (event.key === "Escape") {
              event.currentTarget.value = chat.title;
              event.currentTarget.blur();
            }
          }}
        />
      ) : (
        <button
          type="button"
          className="ac-item ac-chat-link"
          aria-current={active === chat.title ? "page" : undefined}
          onClick={() => {
            if (chat.unread) update(chat.id, { unread: false });
            onOpen(chat);
          }}
        >
          <span className="ac-item-text" title={chat.title}>{chat.title}</span>
          {chat.unread ? <span className="ac-chat-dot" aria-label="未读" /> : null}
        </button>
      )}
      {tools(chat.id, chat.title, !!chat.pinned, chatMenu(chat), () => togglePin(chat))}
    </div>
  );

  const folderRow = ({ name, pinned }: Project) => {
    const inside = chats.filter((chat) => !chat.pinned && chat.folder === name);
    const expanded = open.has(name);
    const key = `folder:${name}`;
    const dropping = drop?.id === key && drag?.kind === "folder" && drag.id !== name;
    return (
      <Fragment key={name}>
        <div
          className="ac-folder-row"
          draggable={renamingFolder !== name}
          data-menu={menu === key ? "" : undefined}
          data-dragging={drag?.kind === "folder" && drag.id === name ? "" : undefined}
          data-drop={dropping ? (drop.after ? "after" : "before") : undefined}
          onDragStart={(event) => dragImage(event, name, () => setDrag({ kind: "folder", id: name }))}
          onDragOver={(event) => {
            if (!drag) return;
            event.preventDefault();
            if (drag.kind === "chat") {
              setFolderDrop(name);
              setDrop(null);
              return;
            }
            const box = event.currentTarget.getBoundingClientRect();
            const after = event.clientY > box.top + box.height / 2;
            if (drop?.id !== key || drop.after !== after) setDrop({ id: key, after });
          }}
          onDragLeave={() => setFolderDrop((value) => (value === name ? null : value))}
          onDrop={(event) => {
            event.preventDefault();
            if (drag?.kind === "chat") dropIntoFolder(name);
            else if (drag?.kind === "folder" && drop) moveFolder(drag.id, name, drop.after);
            resetDrag();
          }}
          onDragEnd={resetDrag}
        >
          {renamingFolder === name ? (
            <input
              className="ac-rename"
              defaultValue={name}
              aria-label="项目名称"
              autoFocus
              onFocus={(event) => event.currentTarget.select()}
              onBlur={(event) => renameProject(name, event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
                if (event.key === "Escape") {
                  event.currentTarget.value = name;
                  event.currentTarget.blur();
                }
              }}
            />
          ) : (
            <button
              type="button"
              className="ac-item ac-folder"
              aria-expanded={expanded}
              title={collapsed ? name : undefined}
              data-drop={folderDrop === name ? "" : undefined}
              onClick={() => toggleFolder(name)}
            >
              <Icon name={expanded ? "folderOpen" : "folder"} size={16} />
              <span className="ac-item-text" title={name}>{name}</span>
              <span className="ac-folder-arrow" aria-hidden="true"><Icon name="chevronRight" size={13} /></span>
            </button>
          )}
          {tools(key, name, pinned, folderMenu(name, pinned), () => toggleProjectPin(name))}
        </div>
        {expanded ? (
          <div className="ac-folder-chats">
            {inside.length === 0 ? <span className="ac-empty">暂无对话</span> : inside.map((chat) => chatRow(chat, true))}
          </div>
        ) : null}
      </Fragment>
    );
  };

  const pinnedChats = chats.filter((chat) => chat.pinned);
  const pinnedProjects = projects.filter((project) => project.pinned);
  const plainProjects = projects.filter((project) => !project.pinned);
  const looseChats = chats.filter((chat) => !chat.pinned && !(chat.folder && projectNames.includes(chat.folder)));

  return (
    <>
      {pinnedProjects.length > 0 || pinnedChats.length > 0 ? (
        <div className="ac-group ac-chat-pinned" role="group" aria-label="置顶">
          <span className="ac-label">置顶</span>
          {pinnedProjects.map(folderRow)}
          {pinnedChats.map((chat) => chatRow(chat))}
        </div>
      ) : null}
      <div className="ac-group" role="group" aria-label={folderLabel}>
        <span className="ac-label">{folderLabel}</span>
        {plainProjects.length === 0 ? <span className="ac-empty">暂无项目</span> : null}
        {plainProjects.map(folderRow)}
      </div>
      {loose ? (
        <div className="ac-group ac-chats" role="group" aria-label="对话">
          <span className="ac-label">对话</span>
          {looseChats.length === 0 ? <span className="ac-empty">暂无对话</span> : null}
          {looseChats.map((chat) => chatRow(chat))}
        </div>
      ) : null}
    </>
  );
}
