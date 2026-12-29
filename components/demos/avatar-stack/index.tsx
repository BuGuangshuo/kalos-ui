"use client";

import "../surface.css";
import { portraits } from "../portraits.ts";
import "./styles.css";

import { KalosAvatar, KalosAvatarStack } from "@/registry/kalos/kalos-avatar-stack";
import type { KalosAvatarPerson } from "@/components/ui/kalos-avatar-shared";

const contacts: KalosAvatarPerson[] = [
  { name: "林舟", seed: "lin-zhou", image: portraits.lin, status: "online" },
  { name: "文档助手", seed: "document-agent", kind: "agent", working: true },
  { name: "陈晓", seed: "chen-xiao", image: portraits.chen, status: "away" },
  { name: "周宁", seed: "zhou-ning", image: portraits.zhou, status: "busy" },
  { name: "吴昕", seed: "wu-xin", image: portraits.gu },
  { name: "许知", image: portraits.wen },
  { name: "沈言", image: portraits.shen },
  { name: "苏晴", image: portraits.su },
  { name: "陆川", image: portraits.lu },
];
const rows = [
  { person: contacts[0], detail: "设计师" },
  { person: contacts[2], detail: "稍后回复" },
  { person: contacts[3], detail: "正在通话" },
  { person: contacts[4], detail: "编辑者" },
  { person: contacts[1], detail: "正在整理 14 份文档" },
  { person: { name: "何川", seed: "he-chuan", image: portraits.he } as KalosAvatarPerson, detail: "移动端工程师" },
];

export function AvatarDemo({ compact }: { compact?: boolean }) {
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

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-avatar-stack">
      <AvatarDemo />
    </div>
  );
}
