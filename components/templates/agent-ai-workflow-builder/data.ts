export const title = "每周内容排期";
export const example = "每周一从我的内容日历里读取创意，把它们写成 Instagram 帖子，再安排在这一周的不同日期发布。";
export const groups = {
  blue: "采集", pink: "跟进", purple: "生成", green: "排期", orange: "审核",
};
export const steps = [
  { id: "start", name: "每周一 9:00", source: "定时触发", task: "每周自动启动工作流", group: "blue", ms: "8ms", count: 1 },
  { id: "read", name: "读取内容创意", source: "Google Sheets", task: "读取标记为「创意」的行", group: "blue", ms: "412ms", count: 3 },
  { id: "write", name: "撰写帖子", source: "Sonnet 5.5", task: "为每条创意撰写一篇 Instagram 帖子", group: "purple", ms: "2.1s", count: 2 },
  { id: "check", name: "检查帖子", source: "代码", task: "检查长度、话题标签与占位符", group: "purple", ms: "6ms", count: 2 },
  { id: "save", name: "写回并排期", source: "Google Sheets", task: "写入帖子、发布日期与状态", group: "green", ms: "384ms", count: 2 },
  { id: "review", name: "标记待审核", source: "Slack", task: "将未通过的帖子发到 #content", group: "orange", ms: "236ms", count: 2 },
  { id: "ask", name: "索要简报", source: "Gmail", task: "发送邮件给创意负责人", group: "pink", ms: "190ms", count: 1 },
] as const;
export type Step = typeof steps[number];
export type Status = "idle" | "running" | "done" | "warning" | "skipped";

export const calendarHeader = ["", "发布日期", "平台", "主题", "内容", "状态"];
const ideas = [
  ["2", "–", "Instagram", "居家冲煮的 3 个误区", "用法压壶时常见的三个错误，语气亲切，结尾提个问题", "创意"],
  ["3", "–", "Instagram", "认识我们的烘焙师", "介绍首席烘焙师 Mara，12 年经验、最爱的咖啡豆和一条小贴士", "创意"],
  ["4", "2026-11-30 09:00", "Instagram", "十二月喝冷萃？", "十二月也适合喝冷萃。口感顺滑，回甘清甜，和每一块饼干都很搭。#冷萃 #冬日咖啡", "已发布"],
  ["5", "–", "LinkedIn", "咖啡师招聘", "三行短文，提到清晨、拉花和互相关心的团队", "草稿"],
  ["6", "–", "Instagram", "节日礼物指南", "–", "创意"],
];
const posts = [
  "你的法压壶值得更好的咖啡。水温太高、研磨太细、压得太早，你踩过哪个坑？#居家冲煮 #咖啡技巧",
  "认识一下 Mara。烘焙了 12 年，她依然期待每一炉咖啡。最近她最爱埃塞俄比亚古吉，建议大家先养豆 5 天再冲。#烘焙师 #精品咖啡",
];
const dates = ["2026-12-07 09:00", "2026-12-09 09:00"];
export function calendar(updated: boolean) {
  return ideas.map((row, index) => updated && index < posts.length
    ? [row[0], dates[index], row[2], row[3], posts[index], "已排期"] : row);
}

export function tableFor(id: Step["id"], input: boolean, failed: boolean) {
  const trigger = [["timestamp", "day", "timezone"], ["2026-12-07T09:00:00", "星期一", "Asia/Shanghai"]];
  const header = ["row_number", "topic", "platform", "content", "status"];
  const rows = ideas.filter(row => row[5] === "创意").map(([n,, platform, topic, text, status]) => [n, topic, platform, text, status]);
  const generated = [["row_number", "topic", "post"], ...posts.map((post, i) => [rows[i][0], rows[i][1], failed ? "[请在此处填写帖子内容]" : post])];
  const checked = generated.map((row, i) => [...row, i === 0 ? "result" : failed ? "含有占位符" : "已通过"]);
  switch (id) {
    case "start": return input ? null : trigger;
    case "read": return input ? trigger : [header, ...rows];
    case "ask": return input ? [header, rows[2]] : [["row_number", "topic", "sent_to"], ["6", rows[2][1], "alex@northwind.example"]];
    case "write": return input ? [header, ...rows.slice(0, 2)] : generated;
    case "check": return input ? generated : checked;
    case "save": return input ? checked : [["row_number", "content", "status", "scheduled_date"],
      ...posts.map((post, i) => [rows[i][0], post, "已排期", dates[i]])];
    case "review": return input ? checked : [["row_number", "topic", "reason", "sent_to"],
      ...rows.slice(0, 2).map(row => [row[0], row[1], "含有占位符", "#content"])];
  }
}
