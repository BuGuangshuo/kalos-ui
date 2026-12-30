import { Fragment, useState, type KeyboardEvent } from "react";
import { ContextMenu } from "@base-ui/react/context-menu";
import { ChevronDown, Paperclip, Star } from "lucide-react";
import { MenuRows, useShellTheme, type MenuEntry } from "../ai-chat-shell/menu";
import { Skel } from "../ai-chat-shell/app-shell";
import { groups, elapsed, type Mail } from "./data";
import { Avatar, Box, Label, Mark, toggle, ChannelIcon, OwnerIcon } from "./parts";

type Props = {
  rows: Mail[];
  scope?: "owner" | "channel";
  navigate: (page: string) => void;
  smart: boolean;
  loading: boolean;
  drafting: boolean;
  picked: number[];
  pick: (ids: number[]) => void;
  open: (m: Mail) => void;
  menu: (m: Mail) => MenuEntry[];
  file: (m: Mail) => void;
};
export function List({ scope, navigate, rows, smart, loading, drafting, picked, pick, open, menu, file }: Props) {
  const theme = useShellTheme();
  const [folded, fold] = useState<number[]>([]);
  const [focus, move] = useState<number>();
  const sections = smart
    ? groups.map((name, i) => ({ name, i, items: rows.filter((m) => m.group === i) }))
    : [{ name: "", i: -1, items: rows }];
  const visible = sections.flatMap((s) => (folded.includes(s.i) ? [] : s.items));
  const stop = visible.find((m) => m.id === focus) ?? visible[0];
  function key(e: KeyboardEvent, m: Mail) {
    const i = visible.indexOf(m);
    const next = ({ ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: visible.length - 1 } as Record<string, number>)[
      e.key
    ];
    if (next !== undefined) {
      e.preventDefault();
      const id = visible[next]?.id;
      if (id)
        e.currentTarget
          .closest("table")
          ?.querySelector<HTMLElement>('[data-mail="' + id + '"]')
          ?.focus();
    }
    if (e.key === "Enter") {
      e.preventDefault();
      open(m);
    }
    if (e.key === " ") {
      e.preventDefault();
      pick(toggle(picked, m.id));
    }
    if (e.key === "F10" && e.shiftKey) {
      e.preventDefault();
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.dispatchEvent(
        new MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          clientX: r.left + 48,
          clientY: r.top + 26,
          button: 2,
        }),
      );
    }
  }
  return (
    <div className="mi-scroll">
      <table className="mi-table" aria-label="邮件列表" aria-busy={loading}>
        <colgroup>
          <col />
          <col />
          <col />
          <col />
          {scope && <col className="mi-route-col" />}
          <col />
        </colgroup>
        <thead>
          <tr>
            <th>
              {!!rows.length && (
                <button
                  aria-label="全选"
                  role="checkbox"
                  aria-checked={!picked.length ? false : picked.length === rows.length ? true : "mixed"}
                  onClick={() => pick(picked.length === rows.length ? [] : rows.map((m) => m.id))}
                >
                  <Box checked={!picked.length ? false : picked.length === rows.length ? true : "mixed"} />
                </button>
              )}
            </th>
            <th>发件人</th>
            <th>邮件</th>
            <th>标签</th>
            {scope && <th className="mi-route-col">{scope === "owner" ? "负责人" : "渠道"}</th>}
            <th>收件时间</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 7 }, (_, i) => (
              <tr className="mi-row" key={i}>
                <td>
                  <Skel width={16} height={16} radius={4} />
                </td>
                <td>
                  <div>
                    <Skel width={28} height={28} radius="50%" />
                    <Skel width={96} height={10} />
                  </div>
                </td>
                <td>
                  <Skel width={i % 2 ? 260 : 320} height={10} />
                </td>
                <td>
                  <Skel width={64} height={22} />
                </td>
                {scope && (
                  <td className="mi-route-col">
                    <Skel width={60} height={16} />
                  </td>
                )}
                <td>
                  <Skel width={28} height={10} />
                </td>
              </tr>
            ))
          ) : !rows.length ? (
            <tr>
              <td colSpan={scope ? 6 : 5} className="mi-empty">
                暂无邮件
              </td>
            </tr>
          ) : (
            sections.map(
              ({ name, i, items }) =>
                !!items.length && (
                  <Fragment key={name}>
                    {smart && (
                      <tr>
                        <td colSpan={scope ? 6 : 5}>
                          <button
                            className="mi-group mi-fold"
                            aria-expanded={!folded.includes(i)}
                            onClick={() => fold(toggle(folded, i))}
                          >
                            <ChevronDown size={13} />
                            <Mark group={i} />
                            {name}
                            <span>{items.length}</span>
                          </button>
                        </td>
                      </tr>
                    )}
                    {!folded.includes(i) &&
                      items.map((m) => {
                        const checked = picked.includes(m.id),
                          writing = m.id === 4 && drafting;
                        return (
                          <ContextMenu.Root key={m.id}>
                            <ContextMenu.Trigger
                              render={<tr />}
                              className="mi-row"
                              data-mail={m.id}
                              data-unread={m.unread || undefined}
                              tabIndex={stop === m ? 0 : -1}
                              aria-selected={checked}
                              onFocus={() => move(m.id)}
                              onClick={() => open(m)}
                              onKeyDown={(e) => key(e, m)}
                            >
                              <td>
                                <button
                                  className="mi-pick"
                                  tabIndex={-1}
                                  aria-label={"选择 " + m.name}
                                  role="checkbox"
                                  aria-checked={checked}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    pick(toggle(picked, m.id));
                                  }}
                                >
                                  <Box checked={checked} />
                                </button>
                              </td>
                              <td>
                                <div>
                                  <Avatar contact={m} />
                                  <span className="mi-name" dir="auto">
                                    {m.name}
                                  </span>
                                  {m.unread && <span className="mi-dot" role="img" aria-label="未读" />}
                                </div>
                              </td>
                              <td>
                                <div>
                                  {smart && m.draft && (
                                    <span className="mi-draft" data-writing={writing || undefined}>
                                      <Mark group={1} />
                                      <span>{writing ? "正在起草" : "草稿就绪"}</span>
                                    </span>
                                  )}
                                  <span className="mi-name" dir="auto">
                                    {m.subject}
                                  </span>
                                  <span className="mi-excerpt">{m.body}</span>
                                </div>
                              </td>
                              <td>
                                <div>
                                  <Label label={m.label} />
                                  {m.attachment && (
                                    <button
                                      aria-label={m.attachment}
                                      title={m.attachment}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        file(m);
                                      }}
                                      onKeyDown={(e) => e.stopPropagation()}
                                    >
                                      <Paperclip size={13} />
                                    </button>
                                  )}
                                </div>
                              </td>
                              {scope && (
                                <td className="mi-route-col">
                                  <button
                                    className="mi-route"
                                    title={m[scope]}
                                    aria-label={"查看" + m[scope]}
                                    onKeyDown={(e) => e.stopPropagation()}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(m[scope]);
                                    }}
                                  >
                                    {scope === "channel" ? (
                                      <ChannelIcon name={m.channel} />
                                    ) : (
                                      <OwnerIcon name={m.owner} />
                                    )}
                                    <span className="mi-route-name">{m[scope]}</span>
                                  </button>
                                </td>
                              )}
                              <td>
                                <div>
                                  {m.star && <Star size={13} className="mi-star" aria-label="已加星标" />}
                                  {elapsed(m.minutes)}
                                </div>
                              </td>
                            </ContextMenu.Trigger>
                            <ContextMenu.Portal>
                              <ContextMenu.Positioner className="ac-menu-positioner">
                                <ContextMenu.Popup className="ac-layer ac-menu mi-context" data-theme={theme}>
                                  <MenuRows theme={theme} items={menu(m)} />
                                </ContextMenu.Popup>
                              </ContextMenu.Positioner>
                            </ContextMenu.Portal>
                          </ContextMenu.Root>
                        );
                      })}
                  </Fragment>
                ),
            )
          )}
        </tbody>
      </table>
    </div>
  );
}
