export const groups = ["待处理", "已拟回复", "动态"];
export const labels = ["客户", "账单", "产品", "合作伙伴", "团队", "安全"];
export const accounts = ["hello", "support", "billing"].map((name) => name + "@kalosui.com");
export const channels = [
  { name: "电子邮件", mark: "gmail" },
  { name: "Slack Connect", mark: "slack" },
  { name: "HubSpot 工单", mark: "hub" },
] as const;
export const team = [
  { name: "何清", portrait: 4, status: "在线" },
  { name: "顾远", portrait: 1, status: "离开" },
  { name: "温言", portrait: 5, status: "离线" },
] as const;
export type Mail = {
  channel: (typeof channels)[number]["name"];
  owner: (typeof team)[number]["name"];
  brand?: "kalos" | "stripe" | "hubspot" | "github" | "calendar";
  file?: File;
  id: number;
  name: string;
  email: string;
  subject: string;
  body: string;
  minutes: number;
  group: number;
  label?: string;
  tabTone: string;
  portrait?: number;
  unread?: boolean;
  star?: boolean;
  attachment?: string;
  note?: string;
  draft?: string;
  folder?: string;
  account?: string;
  replies?: string[];
};
export const sample: Mail[] = [
  {
    id: 1,
    channel: "HubSpot 工单",
    owner: "何清",
    name: "江月",
    email: "priya@lumenhealth.example",
    tabTone: "客户",
    portrait: 7,
    group: 0,
    label: "客户",
    unread: true,
    minutes: 12,
    subject: "合同续签，能否锁定年费？",
    body: "你好，我们的合同月底到期。明年的预算已经确定，续签一年能保持现在的价格吗？本周可以约个时间聊聊。",
    note: "这份 48,000 美元的合同需要你批准折扣。",
  },
  {
    id: 2,
    channel: "Slack Connect",
    owner: "顾远",
    name: "顾言",
    email: "marco@studio.example",
    tabTone: "合作伙伴",
    portrait: 3,
    group: 0,
    label: "合作伙伴",
    unread: true,
    minutes: 48,
    subject: "第一季度合作提案",
    body: "很高兴和你们一起完成这次发布。下季度我们想联合举办一场线上研讨会，并共同撰写客户案例，附件是初步方案。",
    attachment: "第一季度合作方案.pdf",
    note: "需要确认联合活动的时间和预算。",
  },
  {
    id: 3,
    channel: "电子邮件",
    owner: "温言",
    name: "安全团队",
    email: "security@kalosui.com",
    tabTone: "合作伙伴",
    brand: "kalos",
    group: 0,
    label: "安全",
    minutes: 68,
    subject: "检测到陌生设备登录",
    body: "我们发现一台位于葡萄牙里斯本的新设备登录了管理员账户。若非本人操作，请立即重置密码并退出所有会话。",
    note: "请确认这次登录是否由你发起。",
  },
  {
    id: 4,
    channel: "电子邮件",
    owner: "顾远",
    name: "周宁",
    email: "jonas@weber.example",
    tabTone: "产品",
    portrait: 2,
    group: 1,
    label: "账单",
    minutes: 6,
    unread: true,
    subject: "发票 #2041 的增值税号有误",
    body: "你好，今天上午收到的发票上仍是旧税号。能否重新开具？财务部门需要在周五前收到更正后的发票。",
    draft: "周宁，你好，感谢提醒。我会核对新的税号，并在周五前将更正后的发票发给你。",
  },
  {
    id: 5,
    channel: "HubSpot 工单",
    owner: "何清",
    name: "陈晓",
    email: "aiko@ardent.example",
    tabTone: "账单",
    portrait: 0,
    group: 1,
    label: "产品",
    minutes: 34,
    unread: true,
    star: true,
    subject: "关于 API 速率限制的问题",
    body: "我们计划下周批量导入约 200 万条记录。会触发速率限制吗？可否临时提高一天的额度？",
    draft:
      "陈晓，你好，按你们当前套餐的限额，导入 200 万条记录大约需要 9 小时。我们可以临时提高 24 小时的额度，将耗时缩短至 2 小时以内。请告诉我具体日期。",
  },
  {
    id: 6,
    channel: "Slack Connect",
    owner: "温言",
    name: "苏晴",
    email: "lena@studio.example",
    tabTone: "产品",
    portrait: 8,
    group: 1,
    label: "客户",
    minutes: 60,
    subject: "周四的演示可以改期吗？",
    body: "我们这边临时有事，周四下午两点的演示能改到周五上午吗？十一点之前都可以。",
    draft: "苏晴，你好，周五上午十点可以。我稍后更新日历邀请。",
  },
  {
    id: 7,
    channel: "Slack Connect",
    owner: "顾远",
    name: "陆遥",
    email: "tom@kalosui.com",
    tabTone: "账单",
    portrait: 6,
    group: 1,
    label: "团队",
    minutes: 180,
    subject: "设计评审记录",
    body: "这是今天的评审纪要。新版引导流程可以上线，设置页面的间距还需要调整。",
    draft: "谢谢你，陆遥。我会在发布前再检查一遍设置页面的间距。",
  },
  {
    id: 8,
    channel: "电子邮件",
    owner: "何清",
    name: "Stripe",
    email: "billing@stripe.example",
    brand: "stripe",
    tabTone: "产品",
    group: 2,
    label: "账单",
    minutes: 240,
    subject: "12 月账单已生成",
    body: "你的 12 月账单已可下载。3 张卡的总扣款为 1,284 美元，明细请查看附件。",
    attachment: "12 月账单.pdf",
  },
  {
    id: 9,
    channel: "HubSpot 工单",
    owner: "温言",
    name: "HubSpot",
    email: "tickets@hubspot.example",
    brand: "hubspot",
    tabTone: "合作伙伴",
    group: 2,
    minutes: 420,
    subject: "工单 #1048 已解决",
    body: "客户已确认恢复账户访问权限，工单 #1048 已关闭。你可以在工单记录中查看完整对话。",
  },
  {
    id: 10,
    channel: "电子邮件",
    owner: "顾远",
    name: "GitHub",
    email: "notifications@github.example",
    brand: "github",
    tabTone: "合作伙伴",
    group: 2,
    label: "产品",
    minutes: 600,
    subject: "[kalos-ui] 已合并 3 个拉取请求",
    body: "今天有三个拉取请求合并到了主分支，涉及表头边框、活动时间线和标签对齐。",
  },
  {
    id: 11,
    channel: "电子邮件",
    owner: "何清",
    name: "Google 日历",
    email: "calendar@google.example",
    brand: "calendar",
    tabTone: "产品",
    group: 2,
    label: "团队",
    minutes: 1440,
    subject: "已接受：每周计划会议",
    body: "许晴已接受你发出的周一上午 9:30 的每周计划会议邀请。",
  },
];
export function elapsed(minutes: number) {
  return minutes === 0
    ? "刚刚"
    : minutes < 60
      ? minutes + "m"
      : minutes < 1440
        ? Math.floor(minutes / 60) + "h"
        : "昨天";
}
export function suggestion(mail: Mail) {
  return (
    mail.draft ??
    mail.name +
      "，你好，" +
      ({
        1: "我们可以按现有年费续签一年。我会把续签条款整理好发给你，本周四方便通话吗？",
        2: "谢谢你发来的合作方案。我们对联合研讨会很感兴趣，本周可以一起确认时间和预算吗？",
        3: "我正在核对这次登录，请提供设备信息和具体时间。",
      }[mail.id] ?? "已收到关于「" + mail.subject + "」的邮件，谢谢更新。")
  );
}
