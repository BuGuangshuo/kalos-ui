import { useRef, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { Check, Copy, UserPlus, X } from "lucide-react";
import { useFrame } from "../ai-chat-shell/app-shell";
import { Avatar } from "./parts";
import { sample, type Mail } from "./data";

export type Contact = Pick<Mail, "name" | "email" | "portrait" | "brand">;

export function Addresses({
  account,
  people,
  change,
}: {
  account: string;
  people: Contact[];
  change: (people: Contact[]) => void;
}) {
  const { theme, notify } = useFrame();
  const [query, search] = useState("");
  const [active, highlight] = useState(0);
  const [open, show] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const term = query.trim().toLowerCase();
  const options: Contact[] = [...people.filter((c) => !sample.some((m) => m.email === c.email)), ...sample].filter(
    (c) => (c.name + " " + c.email).toLowerCase().includes(term),
  );
  if (!options.length && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(term))
    options.push({ email: term, name: term.split("@")[0] });
  function checked(c: Contact) {
    return people.some((item) => item.email === c.email);
  }
  function toggle(c: Contact) {
    change(checked(c) ? people.filter((item) => item.email !== c.email) : [...people, c]);
    search("");
    highlight(0);
  }
  return (
    <div className="mi-addresses">
      <div className="mi-field">
        <span>发件人</span>
        <Popover.Root>
          <Popover.Trigger className="mi-chip">
            <Avatar />
            顾远
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner className="ac-menu-positioner" align="start" sideOffset={6}>
              <Popover.Popup className="ac-layer ac-menu mi-sender" data-theme={theme}>
                <Avatar />
                <div>
                  顾远
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(account);
                        notify("邮箱地址已复制");
                      } catch {
                        notify("复制失败");
                      }
                    }}
                    title="复制邮箱地址"
                  >
                    {account}
                    <Copy size={12} />
                  </button>
                </div>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      </div>
      <div className="mi-field" ref={anchor}>
        <span>收件人</span>
        {people[0] && (
          <button className="mi-chip mi-remove" aria-label={"移除 " + people[0].name} onClick={() => toggle(people[0])}>
            <Avatar contact={people[0]} />
            <span>{people[0].name}</span>
            <X size={12} />
          </button>
        )}
        {people.length > 1 && (
          <button className="mi-chip" onClick={() => show(true)}>
            {people.slice(1, 4).map((c) => (
              <Avatar key={c.email} contact={c} />
            ))}
            +{people.length - 1}
          </button>
        )}
        <Popover.Root
          open={open}
          onOpenChange={(value) => {
            show(value);
            if (!value) {
              search("");
              highlight(0);
            }
          }}
        >
          <Popover.Trigger className="mi-add">
            <UserPlus size={14} />
            添加
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner anchor={anchor} sideOffset={6} align="center" className="ac-menu-positioner">
              <Popover.Popup className="ac-layer ac-menu mi-contacts" data-theme={theme} initialFocus={true}>
                <header>
                  <UserPlus size={16} />
                  <input
                    type="email"
                    placeholder="输入邮箱或搜索"
                    aria-label="输入邮箱或搜索"
                    value={query}
                    onChange={(e) => {
                      search(e.target.value);
                      highlight(0);
                    }}
                    onKeyDown={(e) => {
                      if (e.nativeEvent.isComposing) return;
                      if (e.key === "Enter" && options[active]) {
                        e.preventDefault();
                        toggle(options[active]);
                      }
                      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && options.length) {
                        e.preventDefault();
                        const next = (active + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
                        highlight(next);
                        list.current?.children[next]?.scrollIntoView({ block: "nearest" });
                      }
                    }}
                  />
                  <Popover.Close aria-label="关闭联系人">
                    <X size={14} />
                  </Popover.Close>
                </header>
                <div ref={list}>
                  {options.map((c, i) => (
                    <button
                      key={c.email}
                      data-active={i === active || undefined}
                      aria-pressed={checked(c)}
                      onMouseMove={() => highlight(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => toggle(c)}
                    >
                      <Avatar contact={c} />
                      <span>
                        {c.name}
                        <small>{c.email}</small>
                      </span>
                      {checked(c) && <Check size={13} />}
                    </button>
                  ))}
                  {!options.length && <p>输入完整邮箱地址以添加收件人</p>}
                </div>
                <footer>
                  已选 {people.length} 位收件人<Popover.Close>完成</Popover.Close>
                </footer>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      </div>
    </div>
  );
}
