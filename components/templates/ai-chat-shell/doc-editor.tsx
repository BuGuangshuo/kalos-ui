"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { Icon, type IconName } from "./icons";
import { ContextMenu, useContextMenu, useShellTheme, type MenuEntry } from "./menu";
import { MOD, SHIFT, Toolbar, ToolButton, ToolMenu, isMenuKey, readText, useAnnounce } from "./toolbar";

export type DocContent = { title: string; paragraphs?: string[]; bullets?: string[]; html?: string };
type Block = "p" | "h1" | "h2" | "h3" | "blockquote";
type ListKind = "ul" | "ol" | "check";

const BLOCKS: { id: Block; label: string; icon: IconName }[] = [
  { id: "p", label: "正文", icon: "text" },
  { id: "h1", label: "标题 1", icon: "heading1" },
  { id: "h2", label: "标题 2", icon: "heading2" },
  { id: "h3", label: "标题 3", icon: "heading3" },
  { id: "blockquote", label: "引用", icon: "quote" },
];

const EMPTY = { block: "p" as Block, bold: false, italic: false, underline: false, strike: false, code: false, link: false, ul: false, ol: false, check: false };

const escape = (text: string) => text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]!);

/** The document's HTML: a title, paragraphs and a list – a checklist when every item starts with [ ] or [x]. */
const toHtml = (doc: DocContent) => {
  if (doc.html !== undefined) return doc.html;
  const bullets = doc.bullets ?? [];
  const checks = bullets.length > 0 && bullets.every((item) => /^\[( |x)\] /i.test(item));
  const list = !bullets.length
    ? ""
    : checks
      ? `<ul data-check>${bullets.map((item) => `<li${/^\[x\]/i.test(item) ? " data-done" : ""}>${escape(item.slice(4))}</li>`).join("")}</ul>`
      : `<ul>${bullets.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>`;
  return [`<h1>${escape(doc.title)}</h1>`, ...(doc.paragraphs ?? []).map((text) => `<p>${escape(text)}</p>`), list].join("");
};

/** Markdown typed at the start of a line, then a space. */
const MARKDOWN: Record<string, Block | ListKind> = { "#": "h1", "##": "h2", "###": "h3", ">": "blockquote", "-": "ul", "*": "ul", "1.": "ol", "[ ]": "check", "[]": "check" };

const count = (text: string) => {
  const cjk = text.match(/[㐀-鿿豈-﫿]/g)?.length ?? 0;
  const latin = text.replace(/[㐀-鿿豈-﫿]/g, " ").match(/\S+/g)?.length ?? 0;
  return { words: cjk + latin, chars: text.replace(/\n/g, "").length };
};
const number = new Intl.NumberFormat("zh-CN");

export function DocEditor({ name, doc, edited, width, onChange }: {
  name: string;
  doc: DocContent;
  edited?: boolean;
  width: number;
  onChange: (html: string) => void;
}) {
  const theme = useShellTheme();
  const editor = useRef<HTMLDivElement>(null);
  const linkButton = useRef<HTMLButtonElement>(null);
  const saved = useRef<Range | null>(null);
  const [state, setState] = useState(EMPTY);
  const [stats, setStats] = useState({ words: 0, chars: 0 });
  const [link, setLink] = useState<{ url: string; had: boolean; fromKey: boolean } | null>(null);
  const [status, announce] = useAnnounce();
  const change = useRef(onChange);
  useEffect(() => {
    change.current = onChange;
  });
  const menu = useContextMenu();

  const measure = () => setStats(count(editor.current?.innerText ?? ""));

  useLayoutEffect(() => {
    if (!editor.current) return;
    editor.current.innerHTML = toHtml(doc);
    measure();
    // The document is written once; later edits live in the element itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** The closest element around the caret that matches, inside the document. */
  const around = (selector: string) => {
    const root = editor.current;
    const node = window.getSelection()?.anchorNode;
    const element = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>(selector);
    return root && element && root.contains(element) && element !== root ? element : null;
  };

  useEffect(() => {
    const read = () => {
      const root = editor.current;
      const selection = window.getSelection();
      if (!root || !selection?.rangeCount || !root.contains(selection.anchorNode)) return;
      saved.current = selection.getRangeAt(0).cloneRange();
      const block = around("h1, h2, h3, blockquote");
      const list = around("ul, ol");
      setState({
        block: (block?.tagName.toLowerCase() as Block | undefined) ?? "p",
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strike: document.queryCommandState("strikeThrough"),
        code: !!around("code"),
        link: !!around("a"),
        ul: list?.tagName === "UL" && !list.hasAttribute("data-check"),
        ol: list?.tagName === "OL",
        check: !!list?.hasAttribute("data-check"),
      });
    };
    document.addEventListener("selectionchange", read);
    return () => document.removeEventListener("selectionchange", read);
  }, []);

  /** Put the caret back where it was before a tool or a menu took the focus. */
  const restore = () => {
    const root = editor.current;
    if (!root) return;
    const selection = window.getSelection();
    if (document.activeElement === root && selection?.rangeCount && root.contains(selection.anchorNode)) return;
    root.focus({ preventScroll: true });
    const range = saved.current;
    if (range && root.contains(range.startContainer) && selection) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
  };
  const commit = () => {
    if (!editor.current) return;
    measure();
    change.current(editor.current.innerHTML);
    document.dispatchEvent(new Event("selectionchange"));
  };
  const exec = (command: string, value?: string) => {
    restore();
    document.execCommand(command, false, value);
    commit();
  };
  const setBlock = (block: Block) => {
    restore();
    if (around("li") && block !== "p") document.execCommand(around("ol") ? "insertOrderedList" : "insertUnorderedList");
    document.execCommand("formatBlock", false, `<${block === state.block && block !== "p" ? "p" : block}>`);
    commit();
  };
  const setList = (kind: ListKind) => {
    restore();
    const list = around("ul, ol");
    const checklist = !!list?.hasAttribute("data-check");
    if (kind === "check") {
      if (checklist) document.execCommand("insertUnorderedList");
      else {
        if (list?.tagName !== "UL") document.execCommand("insertUnorderedList");
        around("ul")?.setAttribute("data-check", "");
      }
    } else if (kind === "ul" && checklist && list) {
      list.removeAttribute("data-check");
      list.querySelectorAll(":scope > li[data-done]").forEach((item) => item.removeAttribute("data-done"));
    } else {
      document.execCommand(kind === "ul" ? "insertUnorderedList" : "insertOrderedList");
      around("ol")?.removeAttribute("data-check");
    }
    commit();
  };
  const toggleCode = () => {
    restore();
    const code = around("code");
    const selection = window.getSelection();
    if (!selection) return;
    if (code) {
      const range = document.createRange();
      range.selectNode(code);
      selection.removeAllRanges();
      selection.addRange(range);
      document.execCommand("insertText", false, code.textContent ?? "");
    } else if (!selection.isCollapsed) {
      document.execCommand("insertHTML", false, `<code>${escape(selection.toString())}</code>`);
    } else {
      announce("请先选中文字");
      return;
    }
    commit();
  };
  const clearFormat = () => {
    restore();
    const selection = window.getSelection();
    document.execCommand("removeFormat");
    document.execCommand("unlink");
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    editor.current?.querySelectorAll("code").forEach((code) => {
      if (range && (range.intersectsNode(code) || code.contains(range.startContainer))) code.replaceWith(document.createTextNode(code.textContent ?? ""));
    });
    commit();
    announce("已清除格式");
  };
  const toggleCheck = (item: HTMLElement) => {
    const done = !item.hasAttribute("data-done");
    item.toggleAttribute("data-done", done);
    commit();
    announce(done ? "已勾选" : "已取消勾选");
  };
  const openLink = (fromKey: boolean) => {
    if (!fromKey) restore();
    const anchor = around("a");
    setLink({ url: anchor?.getAttribute("href") ?? "", had: !!anchor, fromKey });
  };
  const applyLink = (value: string) => {
    const url = value.trim();
    setLink(null);
    restore();
    const selection = window.getSelection();
    const anchor = around("a");
    if (anchor && selection) {
      const range = document.createRange();
      range.selectNodeContents(anchor);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    if (!url) document.execCommand("unlink");
    else {
      const href = /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(url) ? url : `https://${url}`;
      if (selection?.isCollapsed) document.execCommand("insertHTML", false, `<a href="${escape(href)}">${escape(url)}</a>`);
      else document.execCommand("createLink", false, href);
    }
    commit();
  };
  /** "# ", "- ", "1. ", "[ ] " … at the start of a line turn it into a heading or a list. */
  const markdown = () => {
    const root = editor.current;
    const selection = window.getSelection();
    if (!root || !selection?.isCollapsed || !selection.anchorNode || around("li")) return;
    let top: Node = selection.anchorNode;
    while (top.parentNode && top.parentNode !== root) top = top.parentNode;
    const block = around("p, div, h1, h2, h3, blockquote");
    const range = document.createRange();
    if (block) range.setStart(block, 0);
    else range.setStartBefore(top);
    range.setEnd(selection.anchorNode, selection.anchorOffset);
    const typed = range.toString().replace(/ /g, " ");
    const target = typed.endsWith(" ") ? MARKDOWN[typed.slice(0, -1)] : undefined;
    if (!target) return;
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand("delete");
    if (target === "ul" || target === "ol" || target === "check") setList(target);
    else document.execCommand("formatBlock", false, `<${target}>`);
  };
  /** A right click on a word puts the caret in it and selects it, unless it lands on the selection. */
  const pointAt = (x: number, y: number) => {
    const selection = window.getSelection();
    if (!selection) return;
    if (!selection.isCollapsed && selection.rangeCount > 0 && [...selection.getRangeAt(0).getClientRects()].some((box) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)) return;
    const range = document.caretRangeFromPoint?.(x, y);
    if (!range || !editor.current?.contains(range.startContainer)) return;
    selection.removeAllRanges();
    selection.addRange(range);
    const text = range.startContainer.textContent ?? "";
    if (/\S/.test(text[range.startOffset] ?? "") || /\S/.test(text[range.startOffset - 1] ?? "")) {
      selection.modify("move", "forward", "character");
      selection.modify("move", "backward", "word");
      selection.modify("extend", "forward", "word");
    }
  };
  const paste = async () => {
    const text = await readText();
    if (text === null) {
      announce(`请按 ${MOD}V 粘贴，浏览器不允许在这里读取剪贴板`);
      return;
    }
    restore();
    document.execCommand("insertText", false, text);
    commit();
  };
  const toText = () => (state.ul || state.ol || state.check ? setList(state.check ? "check" : state.ol ? "ol" : "ul") : setBlock("p"));

  const contextItems = (): MenuEntry[] => {
    const selection = window.getSelection();
    const selected = !!selection && !selection.isCollapsed && !!editor.current?.contains(selection.anchorNode);
    const listed = state.ul || state.ol || state.check;
    return [
      { label: "剪切", icon: "cut", shortcut: `${MOD}X`, disabled: !selected, onSelect: () => exec("cut") },
      { label: "复制", icon: "copy", shortcut: `${MOD}C`, disabled: !selected, onSelect: () => exec("copy") },
      { label: "粘贴", icon: "paste", shortcut: `${MOD}V`, onSelect: paste },
      {
        label: "格式",
        icon: "format",
        divider: true,
        submenu: [
          { label: "粗体", icon: "bold", shortcut: `${MOD}B`, checked: state.bold, onSelect: () => exec("bold") },
          { label: "斜体", icon: "italic", shortcut: `${MOD}I`, checked: state.italic, onSelect: () => exec("italic") },
          { label: "下划线", icon: "underline", shortcut: `${MOD}U`, checked: state.underline, onSelect: () => exec("underline") },
        ],
      },
      {
        label: "转换为",
        icon: "turnInto",
        submenu: [
          ...BLOCKS.map((block) => ({
            label: block.label,
            icon: block.icon,
            checked: !listed && state.block === block.id,
            onSelect: () => (block.id === "p" ? toText() : setBlock(block.id)),
          })),
          { label: "项目符号列表", icon: "listBullet", shortcut: `${SHIFT}${MOD}8`, checked: state.ul, divider: true, onSelect: () => !state.ul && setList("ul") },
          { label: "编号列表", icon: "listNumbered", shortcut: `${SHIFT}${MOD}7`, checked: state.ol, onSelect: () => !state.ol && setList("ol") },
          { label: "待办清单", icon: "checklist", shortcut: `${SHIFT}${MOD}9`, checked: state.check, onSelect: () => !state.check && setList("check") },
        ],
      },
      { label: "链接…", icon: "link", shortcut: `${MOD}K`, divider: true, onSelect: () => openLink(true) },
      { label: "全选", icon: "selectAll", shortcut: `${MOD}A`, onSelect: () => exec("selectAll") },
    ];
  };

  const wide = width >= 470;
  const labelled = width >= 330;
  const block = BLOCKS.find((item) => item.id === state.block) ?? BLOCKS[0];
  const more: MenuEntry[] = [
    ...(wide
      ? []
      : [
          { label: "项目符号列表", icon: "listBullet" as const, shortcut: `${SHIFT}${MOD}8`, onSelect: () => setList("ul") },
          { label: "编号列表", icon: "listNumbered" as const, shortcut: `${SHIFT}${MOD}7`, onSelect: () => setList("ol") },
          { label: "待办清单", icon: "checklist" as const, shortcut: `${SHIFT}${MOD}9`, onSelect: () => setList("check") },
        ]),
    { label: "删除线", icon: "strike", shortcut: `${SHIFT}${MOD}X`, divider: !wide, onSelect: () => exec("strikeThrough") },
    { label: "行内代码", icon: "inlineCode", shortcut: `${MOD}E`, onSelect: toggleCode },
    { label: "清除格式", icon: "clearFormat", divider: true, onSelect: clearFormat },
  ];

  return (
    <div className="ac-dc">
      <Toolbar label="格式" className="ac-dc-tools">
        <span className="ac-tb-group">
          <ToolButton icon="undo" label="撤销" keys={`${MOD}Z`} onClick={() => exec("undo")} />
          <ToolButton icon="redo" label="重做" keys={`${SHIFT}${MOD}Z`} onClick={() => exec("redo")} />
        </span>
        <span className="ac-tb-group">
          <ToolMenu
            icon={block.icon}
            label="段落样式"
            text={labelled ? block.label : undefined}
            items={BLOCKS.map((item) => ({ label: item.label, icon: item.icon, checked: item.id === state.block, onSelect: () => setBlock(item.id) }))}
          />
        </span>
        <span className="ac-tb-group">
          <ToolButton icon="bold" label="粗体" keys={`${MOD}B`} pressed={state.bold} onClick={() => exec("bold")} />
          <ToolButton icon="italic" label="斜体" keys={`${MOD}I`} pressed={state.italic} onClick={() => exec("italic")} />
          <ToolButton icon="underline" label="下划线" keys={`${MOD}U`} pressed={state.underline} onClick={() => exec("underline")} />
          <Popover.Root
            open={!!link}
            onOpenChange={(open) => {
              if (open) openLink(false);
              else {
                const fromKey = link?.fromKey;
                setLink(null);
                if (fromKey) window.setTimeout(restore);
              }
            }}
          >
            <Popover.Trigger
              ref={linkButton}
              className="ac-tool"
              data-tool=""
              data-tip="链接"
              data-keys={`${MOD}K`}
              aria-label="链接"
              aria-pressed={state.link}
              onMouseDown={(event) => event.preventDefault()}
            >
              <Icon name="link" size={16} />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner side="bottom" align="start" sideOffset={6} collisionPadding={8} className="ac-menu-positioner">
                <Popover.Popup className="ac-layer ac-linkpop" data-theme={theme} finalFocus={() => (link?.fromKey ? false : true)}>
                  {link ? (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        applyLink(new FormData(event.currentTarget).get("url")?.toString() ?? "");
                      }}
                    >
                      <input name="url" type="text" inputMode="url" autoFocus defaultValue={link.url} placeholder="粘贴或输入链接" aria-label="链接地址" spellCheck={false} />
                      {link.had ? (
                        <button type="button" className="ac-btn ac-btn--quiet" onClick={() => applyLink("")}>
                          移除
                        </button>
                      ) : null}
                      <button type="submit" className="ac-btn">
                        应用
                      </button>
                    </form>
                  ) : null}
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
          {wide ? (
            <>
              <ToolButton icon="strike" label="删除线" keys={`${SHIFT}${MOD}X`} pressed={state.strike} onClick={() => exec("strikeThrough")} />
              <ToolButton icon="inlineCode" label="行内代码" keys={`${MOD}E`} pressed={state.code} onClick={toggleCode} />
            </>
          ) : null}
        </span>
        {wide ? (
          <span className="ac-tb-group">
            <ToolButton icon="listBullet" label="项目符号列表" keys={`${SHIFT}${MOD}8`} pressed={state.ul} onClick={() => setList("ul")} />
            <ToolButton icon="listNumbered" label="编号列表" keys={`${SHIFT}${MOD}7`} pressed={state.ol} onClick={() => setList("ol")} />
            <ToolButton icon="checklist" label="待办清单" keys={`${SHIFT}${MOD}9`} pressed={state.check} onClick={() => setList("check")} />
          </span>
        ) : null}
        <span className="ac-tb-group">
          {wide ? <ToolButton icon="clearFormat" label="清除格式" onClick={clearFormat} /> : <ToolMenu icon="more" label="更多格式" items={more} align="end" />}
        </span>
      </Toolbar>
      <div
        ref={editor}
        className="ac-doc"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={`${name}，文档`}
        spellCheck
        onFocus={() => document.execCommand("defaultParagraphSeparator", false, "p")}
        onKeyDown={(event) => {
          const mod = event.metaKey || event.ctrlKey;
          if (isMenuKey(event)) {
            event.preventDefault();
            const selection = window.getSelection();
            const box = selection?.rangeCount ? selection.getRangeAt(0).getBoundingClientRect() : null;
            if (box && (box.width || box.height)) menu.open(box.left, box.bottom + 4, "doc", editor.current);
            else menu.openOn(editor.current, "doc", editor.current);
            return;
          }
          if (mod && !event.altKey) {
            const action = event.shiftKey
              ? ({ Digit7: () => setList("ol"), Digit8: () => setList("ul"), Digit9: () => setList("check"), KeyX: () => exec("strikeThrough") } as Record<string, () => void>)[event.code]
              : ({ b: () => exec("bold"), i: () => exec("italic"), u: () => exec("underline"), k: () => openLink(true), e: toggleCode } as Record<string, () => void>)[event.key.toLowerCase()];
            if (action) {
              event.preventDefault();
              event.stopPropagation();
              action();
              return;
            }
            if (event.key === "Enter") {
              const item = around("ul[data-check] > li");
              if (item) {
                event.preventDefault();
                toggleCheck(item);
              }
            }
            return;
          }
          if (event.key === "Tab" && around("li")) {
            event.preventDefault();
            const checklist = !!around("ul[data-check]");
            document.execCommand(event.shiftKey ? "outdent" : "indent");
            if (checklist) around("ul")?.setAttribute("data-check", "");
            commit();
          }
        }}
        onInput={(event) => {
          const input = event.nativeEvent as InputEvent;
          if (input.inputType === "insertText" && input.data === " ") markdown();
          if (input.inputType === "insertParagraph") around("ul[data-check] > li")?.removeAttribute("data-done");
          commit();
        }}
        onPaste={(event) => {
          event.preventDefault();
          document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
        }}
        onContextMenu={(event) => {
          event.preventDefault();
          pointAt(event.clientX, event.clientY);
          menu.open(event.clientX, event.clientY, "doc", editor.current);
        }}
        onPointerDown={(event) => {
          const item = (event.target as HTMLElement).closest<HTMLElement>("ul[data-check] > li");
          if (!item) return;
          const box = item.getBoundingClientRect();
          if (event.clientX - box.left < 22 && event.clientY - box.top < 22) {
            event.preventDefault();
            toggleCheck(item);
          }
        }}
      />
      <ContextMenu menu={menu} label="编辑" items={contextItems} />
      <p className="ac-dc-foot ac-num">
        {number.format(stats.words)} 个词<i aria-hidden="true"> · </i>
        {number.format(stats.chars)} 个字符
        {edited ? (
          <>
            <i aria-hidden="true"> · </i>已编辑
          </>
        ) : null}
      </p>
      {status}
    </div>
  );
}

