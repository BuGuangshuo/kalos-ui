import { useLayoutEffect, useRef, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { Check, Minus, ChevronDown, Funnel, X } from "lucide-react";
import { useShellTheme, type MenuEntry } from "../ai-chat-shell/menu";
import { CalendarMark, GithubMark, HubSpotMark, GmailMark, SlackMark } from "../dashboard-analytics/brand-icons";
import { WorkspaceLogo } from "@/components/ui/kalos-workspace-logo";
import { StripeMark } from "../sidebar-shared";
import { labels, channels, team, type Mail } from "./data";
import { portraits } from "../dashboard-table/avatars";

export function Mark({ group = 3 }: { group?: number }) {
  return (
    <span className="mi-mark" data-group={group} aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} style={{ animationDelay: ((i * 5) % 9) * -175 + "ms" }} />
      ))}
    </span>
  );
}
const brands = { kalos: WorkspaceLogo, stripe: StripeMark, hubspot: HubSpotMark, github: GithubMark, calendar: CalendarMark };
export function Avatar({ contact }: { contact?: Pick<Mail, "name" | "portrait" | "brand"> }) {
  if (contact?.brand) {
    const Brand = brands[contact.brand];
    return (
      <span className="mi-avatar" data-brand={contact.brand} aria-hidden>
        <Brand />
      </span>
    );
  }
  // The sender uses the same portrait as the Platform account in the sidebar.
  const id = contact ? contact.portrait : 1;
  const src = id === undefined ? undefined : portraits[id];
  return (
    <span className="mi-avatar" aria-hidden style={src ? { backgroundImage: `url(${src})` } : undefined}>
      {!src && contact?.name[0]?.toUpperCase()}
    </span>
  );
}
const channelIcons = { gmail: GmailMark, slack: SlackMark, hub: HubSpotMark };
export function ChannelIcon({ name }: { name: Mail["channel"] }) {
  const Icon = channelIcons[channels.find((c) => c.name === name)!.mark];
  return (
    <span className="mi-channel-icon" aria-hidden>
      <Icon />
    </span>
  );
}
export function OwnerIcon({ name }: { name: Mail["owner"] }) {
  return <Avatar contact={team.find((m) => m.name === name)} />;
}
export function assignmentItems(mail: Mail, update: (patch: Partial<Mail>) => void): MenuEntry[] {
  return team.map(({ name }) => ({
    label: name,
    logo: <OwnerIcon name={name} />,
    checked: mail.owner === name,
    onSelect: () => {
      if (mail.owner !== name) update({ owner: name });
    },
  }));
}
export function Label({ label }: { label?: string }) {
  return label ? (
    <span className="mi-tag" data-tone={label}>
      {label}
    </span>
  ) : null;
}
export function Box({ checked }: { checked: boolean | "mixed" }) {
  return (
    <span className="mi-box" data-on={checked || undefined}>
      {checked === "mixed" ? (
        <Minus size={12} strokeWidth={3} />
      ) : checked ? (
        <Check size={12} strokeWidth={2.5} />
      ) : null}
    </span>
  );
}
export function toggle<T>(list: T[], value: T) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
type FilterProps = { values: string[]; change: (values: string[]) => void };
const sections = [
  { name: "标签", items: labels },
  { name: "状态", items: ["未读", "有附件"] },
];

function SelectedFilters({ values, change }: FilterProps) {
  const chips = useRef<HTMLDivElement>(null);
  const [limit, setLimit] = useState(values.length);
  useLayoutEffect(() => {
    const row = chips.current;
    if (!row) return;
    function measure() {
      if (!row) return;
      const items = Array.from(row.querySelectorAll<HTMLElement>(".mi-filter-chip"));
      const overflow = row.querySelector<HTMLElement>(".mi-filter-more");
      let width = 0;
      for (const [i, item] of items.entries()) {
        width += item.offsetWidth + (i ? 4 : 0);
        const reserve = i === items.length - 1 ? 0 : (overflow?.offsetWidth ?? 32) + 4;
        if (width + reserve > row.clientWidth) {
          setLimit(i);
          return;
        }
      }
      setLimit(items.length);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, [values]);
  return (
    <div className="mi-filter-chips" ref={chips}>
      {values.map((value, index) => (
        <span className="mi-filter-chip" key={value} data-hidden={index >= limit || undefined}>
          {value}
          <button aria-label={"移除" + value} onClick={() => change(toggle(values, value))}>
            <X size={11} />
          </button>
        </span>
      ))}
      <span
        className="mi-filter-more"
        data-hidden={limit >= values.length || undefined}
        title={values.slice(limit).join("、")}
      >
        +{Math.max(0, values.length - limit)}
      </span>
    </div>
  );
}

export function Filters({ values, change }: FilterProps) {
  const theme = useShellTheme();
  const [closed, fold] = useState<string[]>([]);
  const active = values.length > 0;
  return (
    <Popover.Root
      onOpenChange={(open) => {
        if (open) fold([]);
      }}
    >
      <span className="mi-filter-control">
        <Popover.Trigger className="mi-btn" aria-label="筛选">
          <Funnel size={15} strokeWidth={1.6} />
          筛选
          <ChevronDown size={12} style={{ visibility: active ? "hidden" : "visible" }} />
        </Popover.Trigger>
        {active && (
          <button className="mi-filter-clear" aria-label="清除筛选" onClick={() => change([])}>
            <X size={11} />
          </button>
        )}
      </span>
      <Popover.Portal>
        <Popover.Positioner className="ac-menu-positioner" sideOffset={6} align="start">
          <Popover.Popup
            className="ac-layer ac-menu mi-filters"
            data-theme={theme}
            initialFocus={false}
            aria-label="筛选邮件"
          >
            <header>
              <strong>筛选</strong>
              <button disabled={!active} onClick={() => change([])}>
                全部清除
              </button>
            </header>
            {active && <SelectedFilters values={values} change={change} />}
            <div className="mi-filter-list">
              {sections.map(({ name, items }) => {
                const open = !closed.includes(name);
                const count = items.filter((item) => values.includes(item)).length;
                return (
                  <section key={name}>
                    <button className="mi-fold" aria-expanded={open} onClick={() => fold(toggle(closed, name))}>
                      <ChevronDown size={16} strokeWidth={1.5} />
                      <strong>{name}</strong>
                      <small>{items.length}</small>
                      {!!count && <span>已选 {count} 项</span>}
                    </button>
                    <div className="mi-filter-options" role="group" aria-label={name} inert={!open}>
                      <div>
                        {items.map((item) => (
                          <button
                            key={item}
                            role="checkbox"
                            aria-checked={values.includes(item)}
                            onClick={() => change(toggle(values, item))}
                          >
                            <span className="mi-filter-box" aria-hidden>
                              <svg viewBox="0 0 12 12" width="12" height="12" fill="none">
                                <path
                                  d="m3 6.3 2 2 4-4.5"
                                  pathLength="1"
                                  stroke="currentColor"
                                  strokeWidth="1.6"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </span>
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
