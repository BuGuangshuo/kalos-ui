"use client";

import type { ComponentType } from "react";
import type { KalosAvatarPerson, KalosAvatarProps, KalosAvatarStackProps } from "@/components/ui/kalos-avatar-shared";

const contacts: KalosAvatarPerson[] = [
  { name: "林舟", seed: "lin-zhou", image: "/avatars/combobox/lin.webp", status: "online" },
  { name: "文档助手", seed: "document-agent", kind: "agent", working: true },
  { name: "陈晓", seed: "chen-xiao", image: "/avatars/combobox/chen.webp", status: "away" },
  { name: "周宁", seed: "zhou-ning", image: "/avatars/combobox/zhou.webp", status: "busy" },
  { name: "吴昕", seed: "wu-xin", image: "/avatars/combobox/gu.webp" },
  { name: "许知", image: "/avatars/combobox/wen.webp" },
  { name: "沈言", image: "/avatars/combobox/shen.webp" },
  { name: "苏晴", image: "/avatars/combobox/su.webp" },
  { name: "陆川", image: "/avatars/combobox/lu.webp" },
];
const rows = [
  { person: contacts[0], detail: "设计师" },
  { person: contacts[2], detail: "稍后回复" },
  { person: contacts[3], detail: "正在通话" },
  { person: contacts[4], detail: "编辑者" },
  { person: contacts[1], detail: "正在整理 14 份文档" },
  { person: { name: "何川", seed: "he-chuan", image: "/avatars/combobox/he.webp" } as KalosAvatarPerson, detail: "移动端工程师" },
];

export function AvatarDemo({ KalosAvatar, KalosAvatarStack, compact }: {
  KalosAvatar: ComponentType<KalosAvatarProps>;
  KalosAvatarStack: ComponentType<KalosAvatarStackProps>;
  compact?: boolean;
}) {
  if (compact) return <KalosAvatarStack people={contacts} aria-label="文档协作者" />;
  return <div className="avatar-demo-card">
    <div className="avatar-demo-header">
      <span>文档协作</span>
      <KalosAvatarStack people={contacts.map(person => ({ ...person, status: undefined }))} size={24} aria-label="9 位文档协作者" />
    </div>
    <ul className="avatar-demo-list">
      {rows.map(({ person: { image, ...person }, detail }) => <li key={person.seed}>
        <KalosAvatar {...person} src={image} aria-hidden="true" />
        <div><span>{person.name}{person.status ? <span className="sr-only">，{({ online: "在线", away: "离开", busy: "忙碌" })[person.status]}</span> : null}</span><span className="avatar-demo-detail">{detail}</span></div>
      </li>)}
    </ul>
  </div>;
}
