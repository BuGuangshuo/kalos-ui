export const columns = ["低优先级", "中优先级", "高优先级", "已完成"];
export const states = ["待审核", "需要关注", "进行中", "已修复"];
export const owners = ["未分配", "Mara Klein", "Jonas Weber", "Lea Braun", "Tom Fischer", "Alex Morgan"];
export const tags = ["缺陷", "身份验证", "账单", "性能", "移动端", "网页"];
export const projects = ["无", "第三季度稳定性", "结账流程改版", "新用户引导"];

export type Task = {
  id: number;
  title: string;
  description: string;
  priority: number;
  status: number;
  owner: number;
  labels: string[];
  project: number;
  comments: number;
  links: number;
  files: File[];
  messages: string[];
  steps: { title: string; done: boolean }[];
  subscribed: boolean;
  starred: boolean;
};
export function draft(id: number, priority: number): Task {
  return {
    id,
    title: "",
    description: "",
    priority,
    status: priority === 3 ? 3 : 2,
    owner: 0,
    labels: [],
    project: 0,
    comments: 0,
    links: 0,
    files: [],
    messages: [],
    steps: [],
    subscribed: true,
    starred: false,
  };
}
export function changePriority(task: Task, priority: number): Task {
  return { ...task, priority, status: priority === 3 ? 3 : task.status === 3 ? 2 : task.status };
}
const samples: [string, string, number, number, number, number, number, number][] = [
  ["重置密码流程异常", "通过 Google 注册后又设置了密码的用户，无法通过邮件重置密码。", 0, 32, 1, 2, 1, 2],
  ["上传头像时裁剪未生效", "编辑器中能看到裁剪后的区域，保存时却使用了整张原图。", 2, 8, 2, 5, 0, 3],
  ["将设置导出为 CSV", "管理员希望下载工作区设置的 CSV 文件，方便季度审计时核对。", 2, 6, 1, 1, 5, 1],
  ["会话令牌过早失效", "会话仅持续 20 分钟，未达到预期的 24 小时，导致用户反复登录。", 1, 32, 1, 4, 1, 1],
  ["重置密码链接失效", "用户可以收到重置密码邮件，但点击邮件中的链接会打开 404 页面。", 0, 32, 1, 3, 1, 3],
  ["仪表盘加载缓慢", "分析仪表盘首次打开时需要等待 6 至 8 秒才能显示完整数据。", 0, 14, 1, 5, 3, 1],
  ["Safari 无法结账", "使用 Safari 17 的用户无法在新版结账页面完成付款。", 1, 32, 1, 1, 2, 2],
  ["视频通话在 10 分钟后断开", "超过四人参与的视频通话在十分钟左右突然结束，且没有提示。", 1, 18, 2, 2, 0, 1],
  ["Webhook 重试堆积", "投递失败后每秒都会重试一次，队列持续增长，后续通知无法送达。", 0, 9, 1, 3, 3, 1],
  ["WebSocket 连接断开", "连接空闲一分钟后，页面停止接收实时更新。", 3, 32, 0, 4, 5, 1],
  ["移动端登录时崩溃", "登录后偶尔无法创建订单，用户重新打开应用时购物车已清空。", 3, 32, 0, 5, 4, 2],
];
export const initialTasks: Task[] = samples.map(
  ([title, description, status, comments, links, owner, tag, project], index) => ({
    ...draft(index + 101, Math.floor(index / 3)),
    title,
    description,
    status,
    comments,
    links,
    owner,
    project,
    labels: [tags[tag]],
    steps: [
      { title: "在预发布环境复现", done: true },
      { title: "修复并补充回归测试", done: status === 3 },
    ],
    messages: [status === 3 ? "已在最新版本验证，问题已解决。" : "已在预发布环境复现，日志已附上。"],
  }),
);
