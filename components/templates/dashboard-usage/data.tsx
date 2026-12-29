import type { Sequence } from "@/components/demos/workflow-run-timeline";

// Weekly usage in thousands.
export const agents = [
  { name: "调研助手", usage: 1840, pattern: 469, hue: 215 },
  { name: "客服助手", usage: 1320, pattern: 511, hue: 270 },
  { name: "代码审查", usage: 1090, pattern: 464, hue: 250 },
  { name: "广告文案", usage: 940, pattern: 365, hue: 331 },
  { name: "评估任务", usage: 760, pattern: 457, hue: 150 },
  { name: "邮件分类", usage: 620, pattern: 309, hue: 32 },
  { name: "迭代规划", usage: 490, pattern: 401, hue: 190 },
  { name: "会议纪要", usage: 340, pattern: 490, hue: 240 },
];

export const total = agents.reduce((sum, agent) => sum + agent.usage, 0);

const accounts = [
  "Solstice", "Pine Systems", "Drift Labs", "Maple Studio", "River Audio",
  "Juniper", "Summit Media", "Fieldstone", "Oak & Co", "Lumen", "Tideworks",
  "Alpine", "Kite Design", "Echo Finance", "Boreal", "Vista",
];

export const additionalRuns: Sequence[] = [
  {
    label: "#1285",
    subject: "Morrow Health",
    until: 94,
    stages: [
      ["lookup", "整理客户记录", 55, 56.2, "找到 6 条相关记录"],
      ["agent", "生成跟进摘要", 56.2, 58, "摘要已准备", { agentPattern: "101101101" }],
      ["approval", "审批", 58, 64, "Mara 已通过"],
      ["action", "更新 CRM", 64, 65, "已同步 3 个字段"],
      ["wait", "等待回复", 65, 94, "客户已确认时间"],
    ],
  },
  {
    label: "#1286",
    subject: "Atlas Studio",
    until: 96,
    stages: [
      ["lookup", "查找合同", 62, 63.1, "找到 2 份合同"],
      ["agent", "核对续约条款", 63.1, 65.8, "续约周期为 12 个月", { agentPattern: "010111010" }],
      ["approval", "审批", 65.8, 71, "Mara 已通过"],
      ["action", "发送续约方案", 71, 72.4, "Gmail"],
      ["wait", "等待回复", 72.4, 96, "对方正在审核"],
    ],
  },
  {
    label: "#1287",
    subject: "Cedar Works",
    until: 98,
    stages: [
      ["agent", "汇总会议纪要", 68, 70.3, "记录 5 项待办", { agentPattern: "111000111" }],
      ["approval", "审批", 70.3, 73, "Mara 已通过"],
      ["action", "分配跟进任务", 73, 74, "已分配给销售团队"],
      ["record", "更新商机", 74, 75.5, "商机阶段已更新"],
      ["wait", "等待回复", 75.5, 98, "等待客户反馈"],
    ],
  },
  ...accounts.map((subject, index): Sequence => {
    const start = 1 + (index * 11) % 29;
    const send = start + 4 + (index % 5);
    const reply = send + 8 + (index * 7) % 35;
    return {
      label: "#" + (1280 - index),
      subject,
      stages: [
        ["lookup", "补全资料", start, start + 1, "已核实联系人"],
        ["agent", "起草邮件", start + 1, start + 2, "已生成跟进邮件", { agentPattern: index % 2 ? "101101101" : "010101111" }],
        ["approval", "审批", start + 2, send, "Mara 已通过"],
        ["action", "发送邮件", send, send + 1, "Gmail"],
        ["wait", "等待回复", send + 1, reply, "已收到回复"],
        ["record", "更新商机", reply, reply + 1, "已记录跟进结果"],
      ],
    };
  }),
];
