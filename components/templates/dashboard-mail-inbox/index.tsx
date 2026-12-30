"use client";
import { useEffect, useRef, useState } from "react";
import {
  Archive,
  Settings,
  SunMoon,
  KeyRound,
  MonitorSmartphone,
  LogOut,
  ChevronDown,
  Forward,
  ChevronsLeft,
  Clock,
  Inbox as InboxIcon,
  Search,
  MailOpen,
  Mail as Envelope,
  Reply,
  Send,
  SquarePen,
  Star,
  Tag,
} from "lucide-react";
import { AppShell, ChatFrame, useFrame, type NavItem } from "../ai-chat-shell/app-shell";
import { Navigation, Group, Row, Dots, Logo, Apps, Avatar as TeamAvatar } from "../sidebar-shared";
import { KalosBreadcrumb } from "@/registry/kalos/kalos-breadcrumb";
import { Icon } from "../ai-chat-shell/icons";
import { ShellMenu, type MenuEntry } from "../ai-chat-shell/menu";
import { useWorkArea, type WorkPage } from "../ai-chat-shell/workspace";
import { useTemplateMode } from "../template-mode-context";
import { accounts, channels, team, groups, labels, sample, type Mail } from "./data";
import { MailIcon } from "./mail-icons";
import { AccountSettings, type SettingsPage } from "./settings";
import { List } from "./list";
import { Compose } from "./compose";
import { Attachment, FileMark } from "./attachment";
import { Reader, EmptyPanel } from "./reader";
import { Avatar, Mark, Filters, toggle, assignmentItems, ChannelIcon, OwnerIcon } from "./parts";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/workspace.css";
import "./colors.css";
import "./screen.css";
import "./panel.css";
type Mode = "data" | "loading" | "empty";
function Inbox({ mode }: { mode: Mode }) {
  const { notify, preference, setPreference } = useFrame();
  const [settings, setSettings] = useState<SettingsPage>();
  const [autoRead, setAutoRead] = useState(true);
  const [mails, setMails] = useState(mode === "data" ? sample : []);
  const [account, switchTo] = useState(accounts[0]);
  const [page, go] = useState("收件箱");
  const [filters, filter] = useState<string[]>([]);
  const [picked, pick] = useState<number[]>([]);
  const [smart, sort] = useState(true);
  const [drafting, write] = useState(true);
  const loading = mode === "loading";
  useEffect(() => {
    const timer = setTimeout(() => write(false), 4200);
    return () => clearTimeout(timer);
  }, []);
  const local = mails.filter((m) => (m.account ?? accounts[0]) === account && m.folder !== "删除");
  const inbox = local.filter((m) => !m.folder);
  const unread = loading ? 4 : inbox.filter((m) => m.unread).length;
  const drafts = loading ? 4 : inbox.filter((m) => m.draft).length;
  const channel = channels.find((c) => c.name === page);
  const member = team.find((m) => m.name === page);
  const group = channel ? "渠道" : member ? "团队" : labels.includes(page) ? "标签" : "邮件";
  const sources: NavItem[] = channels.map(({ name, mark }) => ({
    label: name,
    icon: "mail",
    glyph: <Apps names={[mark]} />,
    count: inbox.filter((m) => m.channel === name).length,
  }));
  const members: NavItem[] = team.map(({ name, portrait, status }, index) => ({
    label: name,
    icon: "user",
    glyph: (
      <span data-status={index} title={status}>
        <TeamAvatar id={portrait} />
      </span>
    ),
    count: inbox.filter((m) => m.owner === name).length,
  }));
  const primary: NavItem[] = [
    { label: "收件箱", icon: "inbox", glyph: <InboxIcon />, count: unread },
    { label: "星标邮件", icon: "pin", glyph: <Star /> },
    { label: "草稿箱", icon: "pencil", glyph: <SquarePen />, count: drafts },
    { label: "邮件助手", icon: "mail", glyph: <Dots /> },
  ];
  const views: NavItem[] = [
    { label: "已发送", icon: "mail", glyph: <Send /> },
    { label: "稍后处理", icon: "clock", glyph: <Clock /> },
    { label: "归档", icon: "archive", glyph: <Archive /> },
  ];
  const tags: NavItem[] = labels.map((label) => ({
    label,
    icon: "ticket",
    glyph: <Tag data-tone={label} />,
  }));
  const destinations = [...primary, ...views, ...sources, ...members, ...tags];
  function navRow({ label, glyph, count }: NavItem) {
    return (
      <Row key={label} name={label} mark={glyph} end={count ? label === "收件箱" ? <b>{count}</b> : count : null} />
    );
  }
  function messagesForPage() {
    if (channel) return inbox.filter((m) => m.channel === channel.name);
    if (member) return inbox.filter((m) => m.owner === member.name);
    if (page === "收件箱") return inbox;
    if (page === "星标邮件") return local.filter((m) => m.star);
    if (page === "草稿箱" || page === "邮件助手") return inbox.filter((m) => m.draft);
    if (labels.includes(page)) return local.filter((m) => m.label === page);
    return local.filter((m) => m.folder === page);
  }
  const scoped = messagesForPage();
  const selectedTags = filters.filter((f) => labels.includes(f));
  const rows = scoped.filter(
    (m) =>
      (!selectedTags.length || selectedTags.includes(m.label ?? "")) &&
      (!filters.includes("未读") || m.unread) &&
      (!filters.includes("有附件") || m.attachment),
  );
  const grouped = smart && page === "收件箱";
  if (!grouped) rows.sort((a, b) => a.minutes - b.minutes);
  const selected = picked.filter((id) => rows.some((m) => m.id === id));
  function reset(label: string) {
    go(label);
    filter([]);
    pick([]);
  }
  const work = useWorkArea({ initialTabs: [] });
  const nextDraftId = useRef(1);
  function change(ids: number[], patch: Partial<Mail>) {
    setMails((list) => list.map((m) => (ids.includes(m.id) ? { ...m, ...patch } : m)));
    if (patch.owner) notify("已分配给" + patch.owner);
    if ("folder" in patch) {
      pick((current) => current.filter((id) => !ids.includes(id)));
      for (const id of ids) {
        work.close("p:" + id);
        work.close("p:file" + id);
        work.close("p:forward" + id);
      }
      notify(
        patch.folder === "删除"
          ? "邮件已删除"
          : patch.folder === "稍后处理"
            ? "已推迟到明天 9:00"
            : patch.folder
              ? "邮件已归档"
              : "已移回收件箱",
      );
    }
  }
  function deliver(tab: string, from: string) {
    return (name: string, email: string, subject: string, body: string, file?: File) => {
      const id = Math.max(11, ...mails.map((m) => m.id)) + 1;
      const recipient = sample.find((contact) => contact.email === email.split(", ")[0]);
      const sent: Mail = {
        channel: "电子邮件",
        owner: "顾远",
        brand: recipient?.brand,
        id,
        name,
        email,
        subject,
        body,
        account: from,
        folder: "已发送",
        minutes: 0,
        group: 2,
        tabTone: "客户",
        portrait: recipient?.portrait,
        file,
        attachment: file?.name,
      };
      setMails((list) => [sent, ...list]);
      if (tab.startsWith("compose:") || tab.startsWith("forward")) work.close("p:" + tab);
      notify("邮件已发送");
    };
  }
  function compose() {
    work.show(`compose:${nextDraftId.current++}`);
  }
  function workPage(key: string): WorkPage | undefined {
    if (key.startsWith("compose:"))
      return {
        id: key,
        title: "新邮件",
        glyph: <MailIcon name="compose" size={14} />,
        content: <Compose account={account} send={deliver(key, account)} />,
      };
    const mail = mails.find((item) => String(item.id) === key.replace(/^(forward|file)/, ""));
    if (!mail) return;
    if (key.startsWith("file"))
      return {
        id: key,
        title: mail.attachment ?? "附件",
        glyph: mail.file ? undefined : <FileMark />,
        icon: "file",
        content: <Attachment mail={mail} />,
      };
    const forward = key.startsWith("forward");
    const from = mail.account ?? accounts[0];
    if (forward)
      return {
        id: key,
        title: "新邮件",
        glyph: <MailIcon name="compose" size={14} />,
        content: <Compose forward={mail} account={from} send={deliver(key, from)} />,
      };
    return {
      id: key,
      title: mail.subject,
      glyph: (
        <span className="mi-tab-icon" data-tone={mail.tabTone}>
          <MailIcon name="mail" size={14} />
        </span>
      ),
      content: (
        <Reader
          mail={mail}
          navigate={reset}
          account={from}
          update={(patch) => change([mail.id], patch)}
          drafting={drafting && mail.id === 4}
          send={deliver(key, from)}
        />
      ),
    };
  }
  const area = { ...work, page: workPage, openNew: compose, reset: compose };
  function open(m: Mail) {
    if (autoRead) change([m.id], { unread: false });
    area.show(String(m.id));
  }
  function menu(m: Mail): MenuEntry[] {
    const update = (patch: Partial<Mail>) => change([m.id], patch);
    return [
      { label: "打开", icon: "arrowUpRight", shortcut: "↵", onSelect: () => open(m) },
      {
        label: "回复",
        logo: <Reply size={15} />,
        onSelect: () => {
          open(m);
          requestAnimationFrame(() =>
            document.querySelector<HTMLTextAreaElement>(".mi-screen .ac-pane:not([hidden]) textarea")?.focus(),
          );
        },
      },
      { label: "转发", logo: <Forward size={15} />, onSelect: () => area.show("forward" + m.id) },
      {
        label: selected.includes(m.id) ? "取消选择" : "选择",
        divider: true,
        icon: "selectAll",
        onSelect: () => pick(toggle(selected, m.id)),
      },
      { label: m.unread ? "标为已读" : "标为未读", icon: "mail", onSelect: () => update({ unread: !m.unread }) },
      { label: m.star ? "取消星标" : "添加星标", logo: <Star size={15} />, onSelect: () => update({ star: !m.star }) },
      {
        label: "分配给",
        icon: "user",
        submenu: assignmentItems(m, update),
      },
      {
        label: "标签",
        logo: <Tag size={15} />,
        submenu: [...labels, "无标签"].map((label) => ({
          label,
          checked: label === (m.label ?? "无标签"),
          onSelect: () => update({ label: label === "无标签" ? undefined : label }),
        })),
      },
      {
        label: "移至",
        icon: "folder",
        submenu: groups.map((label, group) => ({
          label,
          checked: m.group === group,
          onSelect: () => update({ group }),
        })),
      },
      {
        label: "复制邮箱地址",
        divider: true,
        icon: "copy",
        onSelect: async () => {
          try {
            await navigator.clipboard.writeText(m.email);
            notify("邮箱地址已复制");
          } catch {
            notify("复制失败");
          }
        },
      },
      { label: "推迟到明天", divider: true, icon: "clock", onSelect: () => update({ folder: "稍后处理" }) },
      {
        label: m.folder ? "移回收件箱" : "归档",
        icon: "archive",
        onSelect: () => update({ folder: m.folder ? undefined : "归档" }),
      },
      { label: "删除", divider: true, danger: true, icon: "trash", onSelect: () => update({ folder: "删除" }) },
    ];
  }
  function bulk(patch: Partial<Mail>) {
    change(selected, patch);
    pick([]);
  }
  function selectAccount(address: string) {
    if (address === account) return;
    switchTo(address);
    reset("收件箱");
    area.tabs.forEach((t) => work.close(t.key));
  }
  const searchGroups = [
    { id: "compose", label: "操作", commands: [{ id: "compose", label: "新邮件", icon: <SquarePen size={16} /> }] },
    {
      id: "mail",
      label: "邮件",
      commands: local.map((m) => ({
        id: String(m.id),
        label: m.subject,
        hint: m.name,
        keywords: [m.name, m.email, m.body, m.channel, m.owner].join(" "),
        icon: <Avatar contact={m} />,
      })),
    },
  ];
  return (
    <AppShell
      searchGroups={searchGroups}
      onCommand={(id) => {
        if (id === "compose") compose();
        else {
          const mail = local.find((m) => String(m.id) === id);
          if (mail) open(mail);
        }
      }}
      workspace="Kalos UI"
      active={page}
      nav={destinations}
      renderNavigation={({ collapsed, toggle, navigate, searching, openSearch }) => {
        const title = collapsed ? "展开侧边栏" : "收起侧边栏";
        return (
          <Navigation.Provider
            value={{
              selected: { title: page, group },
              select: navigate,
              collapsed,
              expand: () => {
                if (collapsed) toggle();
              },
            }}
          >
            <div className="ksb ksb-support" data-small={collapsed}>
              <aside aria-label="邮件">
                <div className="ksb-top">
                  <button className="ksb-brand" onClick={() => navigate("收件箱")}>
                    <span>
                      <Logo />
                    </span>
                    Kalos UI
                  </button>
                  <button
                    className="ksb-action"
                    aria-label="搜索"
                    title="搜索 ⌘K"
                    aria-keyshortcuts="Meta+K Control+K"
                    aria-haspopup="dialog"
                    aria-expanded={searching}
                    onClick={openSearch}
                  >
                    <Search />
                  </button>
                  <button
                    className="ksb-action ksb-collapse"
                    aria-label={title}
                    title={title}
                    aria-expanded={!collapsed}
                    onClick={toggle}
                  >
                    <ChevronsLeft />
                  </button>
                </div>
                <nav>
                  {primary.map(navRow)}
                  <Group title="视图">{views.map(navRow)}</Group>
                  <Group title="渠道">{sources.map(navRow)}</Group>
                  <Group title="团队">{members.map(navRow)}</Group>
                  <Group title="标签">{tags.map(navRow)}</Group>
                </nav>
              </aside>
            </div>
          </Navigation.Provider>
        );
      }}
      sideCards={false}
      mailbox={{
        address: account,
        items: [
          { label: "常规设置", value: "general", icon: <Settings />, onSelect: () => setSettings("常规设置") },
          {
            label: "切换主题",
            value: "theme",
            icon: <SunMoon />,
            submenu: (
              [
                ["light", "浅色"],
                ["dark", "深色"],
                ["system", "跟随系统"],
              ] as const
            ).map(([value, label]) => ({
              label,
              value,
              type: "radio",
              checked: preference === value,
              onSelect: () => setPreference(value, document.activeElement),
            })),
          },
          { label: "修改密码", value: "password", icon: <KeyRound />, onSelect: () => setSettings("修改密码") },
          { label: "设备管理", value: "devices", icon: <MonitorSmartphone />, onSelect: () => setSettings("设备管理") },
          {
            label: "退出登录",
            value: "logout",
            icon: <LogOut />,
            divider: true,
            danger: true,
            onSelect: () => notify("已退出登录（演示）"),
          },
        ],
      }}
      defaultPanelOpen={false}
      panelTitle="邮件"
      emptyPanel={<EmptyPanel />}
      panelWidth={{ default: 400, min: 352 }}
      workArea={area}
      onNavigate={(label) => (destinations.some((item) => item.label === label) ? reset(label) : notify(label))}
    >
      <AccountSettings
        page={settings}
        close={() => setSettings(undefined)}
        smart={smart}
        sort={sort}
        autoRead={autoRead}
        setAutoRead={setAutoRead}
      />
      <header className="mi-head" key={page} aria-live="polite">
        <KalosBreadcrumb items={[{ label: "Kalos UI", onClick: () => reset("收件箱") }, { label: group }]} />
        <h1>
          {channel && <ChannelIcon name={channel.name} />}
          {member && <OwnerIcon name={member.name} />}
          {page}
          {member && <small>{member.status}</small>}
        </h1>
      </header>
      <div className="mi-tools">
        <ShellMenu
          items={accounts.map((label) => ({
            label,
            icon: "inbox",
            checked: label === account,
            onSelect: () => selectAccount(label),
          }))}
          trigger={
            <button className="mi-btn mi-account">
              <Icon name="inbox" size={15} />
              <span>{account}</span>
              <ChevronDown size={12} />
            </button>
          }
        />
        <i />
        {selected.length ? (
          <div className="mi-bulk">
            <span role="status">已选 {selected.length}</span>
            <button
              className="mi-btn"
              aria-label={page === "归档" ? "移回收件箱" : "归档"}
              onClick={() => bulk({ folder: page === "归档" ? undefined : "归档" })}
            >
              <Archive size={15} />
              <span>{page === "归档" ? "移回收件箱" : "归档"}</span>
            </button>
            <button className="mi-btn" aria-label="标为已读" onClick={() => bulk({ unread: false })}>
              <MailOpen size={15} />
              <span>标为已读</span>
            </button>
            <button className="mi-btn" aria-label="标为未读" onClick={() => bulk({ unread: true })}>
              <Envelope size={15} />
              <span>标为未读</span>
            </button>
          </div>
        ) : (
          !!scoped.length && (
            <Filters
              values={filters}
              change={(v) => {
                filter(v);
                pick([]);
              }}
            />
          )
        )}
        {page === "收件箱" && (
          <button
            role="switch"
            aria-label="智能收件箱"
            aria-checked={smart}
            className="mi-switch"
            onClick={() => sort(!smart)}
          >
            <Mark />
            <span>智能收件箱</span>
            <span className="mi-track" aria-hidden>
              <span />
            </span>
          </button>
        )}
        <button className="mi-btn mi-primary" onClick={compose}>
          <MailIcon name="compose" size={14} />
          新邮件
        </button>
      </div>
      <List
        scope={channel ? "owner" : member ? "channel" : undefined}
        navigate={reset}
        rows={rows}
        smart={grouped}
        loading={loading}
        drafting={drafting}
        picked={selected}
        pick={pick}
        open={open}
        menu={menu}
        file={(m) => area.show("file" + m.id)}
      />
    </AppShell>
  );
}
export function KalosDashboardMailInbox({ mode }: { mode?: Mode } = {}) {
  const preview = useTemplateMode();
  const state = mode ?? (preview.mode === "loading" || preview.mode === "empty" ? preview.mode : "data");
  return (
    <ChatFrame className="mi-screen">
      <Inbox key={state + preview.replay} mode={state} />
    </ChatFrame>
  );
}
