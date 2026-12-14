export const kindLabels = { trigger: "触发器", agent: "智能体", tool: "工具", logic: "逻辑", action: "操作" };
type Kind = keyof typeof kindLabels;

function item(kind: Kind, label: string, sub: string, description: string) {
  return { kind, label, sub, description };
}

const types = {
  signup: item("trigger", "用户注册", "auth.user_created", "有人注册账号时启动工作流。"),
  upload: item("trigger", "文档上传", "file.uploaded", "表单或文件夹收到文件时启动工作流。"),
  schedule: item("trigger", "定时任务", "schedule", "按指定时间启动，例如每周一上午 9 点。"),
  webhook: item("trigger", "Webhook", "webhook", "其他应用调用指定的 URL 时启动工作流。"),
  agent: item("agent", "AI 智能体", "agent", "读取运行数据，调用模型进行判断、写作或使用工具。"),
  http: item("tool", "HTTP 请求", "request", "调用 API，将响应传递给下一步。"),
  calculation: item("tool", "计算", "calculate", "根据运行数据计算数值。"),
  parser: item("tool", "文件解析", "file.parse", "从 PDF、表格或文档中提取字段。"),
  validation: item("tool", "数据校验", "validate", "按规则检查数据，拦截无效输入。"),
  branch: item("logic", "条件分支", "branch", "根据条件选择下一条执行路径。"),
  merge: item("logic", "合并", "merge", "等待多条路径执行完毕，合并数据。"),
  wait: item("logic", "等待", "delay", "暂停一段时间，或等待指定时间。"),
  loop: item("logic", "循环", "for.each", "为列表中的每一项执行后续步骤。"),
  database: item("action", "数据库", "database", "在数据表中新建或更新记录。"),
  notification: item("action", "消息通知", "notify", "向频道或个人发送消息。"),
  email: item("action", "发送邮件", "email", "使用邮件模版发送邮件。"),
  callback: item("action", "调用 Webhook", "webhook.send", "将数据发送至 Webhook 后结束运行。"),
  end: item("action", "结束", "end", "在此结束运行。"),
};

export type NodeType = keyof typeof types;
export type Point = { x: number; y: number };
export type FlowNode = Point & {
  id: string;
  type: NodeType;
  title: string;
  sub?: string;
  config?: Record<string, string>;
};
export type Port = "out" | "yes" | "no";
export type FlowEdge = { id: string; from: string; port: Port; to: string };
export type Graph = { nodes: FlowNode[]; edges: FlowEdge[] };
export type View = Point & { zoom: number };
export const nodeMeta = (type: NodeType) => types[type];
export const isTrigger = (type: NodeType) => types[type].kind === "trigger";
export const portLabels = { out: "输出", yes: "是", no: "否" };
export function ports(type: NodeType): Port[] {
  if (type === "branch") return ["yes", "no"];
  return type === "end" || type === "callback" ? [] : ["out"];
}

export const groups = [
  { title: kindLabels.trigger, items: ["signup", "upload", "schedule", "webhook"] },
  { title: kindLabels.tool, items: ["agent", "http", "calculation", "parser", "validation"] },
  { title: kindLabels.logic, items: ["branch", "merge", "wait", "loop"] },
  { title: kindLabels.action, items: ["database", "notification", "email", "callback", "end"] },
] satisfies { title: string; items: NodeType[] }[];

export const defaultConfigs: Partial<Record<NodeType, Record<string, string>>> = {
  signup: { source: "注册表单" },
  upload: { extensions: ".pdf,.docx" },
  agent: {
    model: "自动", tools: "CRM 查询,网页搜索",
    instructions: "读取注册信息和企业域名，将客户分为初创企业、中型企业或大型企业，并用一句话说明原因。",
  },
  http: { method: "GET", url: "https://api.clearbit.com/v2/companies/find?domain={{user.domain}}" },
  branch: { field: "customer.plan", operator: "=", value: "Pro" },
  notification: { channel: "#sales", message: "{{user.name}}（{{company.name}}）注册了 Pro 套餐" },
  database: { table: "customers", operation: "insert" },
};

function sample(type: NodeType, x: number, y: number, title: string, sub?: string): FlowNode {
  return { id: type, type, x, y, title, sub, config: defaultConfigs[type] };
}

export const sampleNodes: FlowNode[] = [
  sample("signup", 0, 0, "用户注册", "当新用户注册时"),
  sample("upload", 330, 0, "文档上传"),
  sample("agent", 0, 150, "客户分类", "按套餐和企业规模分类"),
  sample("http", 0, 300, "补全企业信息", "通过域名查询企业信息"),
  sample("branch", 0, 450, "条件分支"),
  sample("notification", -160, 600, "通知团队", "Slack 上的 #sales 频道"),
  sample("database", 160, 600, "创建记录", "添加客户信息"),
];

export function connection(from: string, to: string, port: Port = "out"): FlowEdge {
  return { id: [from, port, to].join(":"), from, port, to };
}

export const sampleEdges: FlowEdge[] = [
  connection("signup", "agent"),
  connection("agent", "http"),
  connection("http", "branch"),
  connection("branch", "notification", "yes"),
  connection("branch", "database", "no"),
];

export type Condition = { field: string; operator: string; value: string };
export const newCondition: Condition = { field: "customer.plan", operator: "=", value: "" };

export function getConditions({ config = {} }: FlowNode): Condition[] {
  const { field = newCondition.field, operator = newCondition.operator, value = "", conditions } = config;
  const rows = [{ field, operator, value }];
  if (!conditions) return rows;
  try {
    const extra = JSON.parse(conditions);
    if (Array.isArray(extra)) {
      for (const condition of extra) {
        if (typeof condition?.field === "string" && typeof condition.operator === "string" && typeof condition.value === "string") {
          rows.push(condition);
        }
      }
    }
  } catch {
    // Imported workflows may store just the first condition.
  }
  return rows;
}
