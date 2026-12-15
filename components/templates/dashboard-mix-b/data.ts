const dates = ["1月8日", "1月15日", "1月22日", "2月3日", "2月11日", "2月19日", "3月2日", "3月9日", "3月18日", "3月27日", "4月6日", "今天"];
const rates = [61, 64, 70, 68, 74, 79, 77, 83, 85, 81, 88, 92];
export const versions = rates.map((rate, index) => ({
  label: `v${index + 1}`, date: dates[index], rate, delta: rate - (rates[index - 1] ?? rate),
}));
export const latest = versions.length - 1;
export const model = "claude-sonnet-5-5";
export const signed = (value: number) => (value < 0 ? "−" : "+") + Math.abs(value);

type Sample = [input: string, expected: string, output: string, score: number, seconds: number];
const samples: Sample[] = [
  ["订单 #48213 已经 9 天了，什么时候能到？", "查询物流，提供单号并为延误致歉", "抱歉让你久等了。订单 #48213 已于 5 月 2 日发出，可在订单详情中查看最新物流。", 5, 1.2],
  ["刚买了年付套餐，可以申请退款吗？", "提供退款政策链接，不承诺退款", "年付套餐可在购买后 30 天内提交退款申请，具体条件见退款政策。", 5, 1.2],
  ["Wie ändere ich meine Rechnungsadresse?", "用德语回复并说明设置路径", "Unter Einstellungen → Abrechnung → Adresse kannst du die Rechnungsadresse ändern.", 5, 1.1],
  ["发票上的增值税税号填错了，怎么修改？", "说明修改步骤，协助重开发票", "请在「设置 → 账单」更正税号，保存后我可以帮你申请重开。", 4, 1.4],
  ["上传 200 MB 的文件时应用总是崩溃。", "说明 100 MB 上限，建议压缩或分卷", "单个文件不能超过 100 MB，所以这次上传没有成功。", 3, 1.6],
  ["怎么邀请同事加入我的工作区？", "说明邀请入口和所需权限", "管理员可在「设置 → 成员」中点击「邀请」，输入同事的邮箱即可。", 5, 1],
  ["现在取消订阅会立刻失去访问权限吗？", "说明当前计费周期内仍可使用", "你可以继续使用付费功能，直到当前计费周期结束。", 5, 1],
  ["我想导出所有对话记录。", "说明导出格式和下载方式", "在「设置 → 数据」选择导出 JSON。文件准备好后，你会收到下载邮件。", 5, 1.2],
  ["上周的账单为什么扣了两次款？", "核对扣款记录，避免收集卡号", "请提供两笔交易的日期和金额，以便核查。请勿发送完整卡号。", 4, 1.4],
  ["你们支持直接连接 Salesforce 吗？", "暂不支持，建议通过 Zapier 连接", "支持，内置的 Salesforce 集成可以双向同步联系人。", 2, 1.9],
  ["可以在平板上使用吗？", "说明支持的浏览器", "可以，在平板上使用最新版 Safari 或 Chrome 即可。", 5, 0.9],
  ["如何停止接收每周摘要？", "说明通知偏好的位置", "进入「设置 → 通知」，关闭每周邮件摘要。", 5, 1.1],
  ["能恢复刚刚删除的文件夹吗？", "提供回收站入口和保留期限", "请在 30 天内打开回收站，选中文件夹后点击「恢复」。", 5, 1.1],
  ["怎么把工作区转给另一位管理员？", "说明权限要求和转让步骤", "所有者可在「成员」中打开对方的操作菜单，选择转让所有权并确认。", 4, 1.3],
  ["如何彻底删除我的工作区？", "说明操作路径并提醒不可恢复", "在「设置 → 账户」中选择删除工作区。删除后所有数据都无法恢复。", 5, 1.1],
  ["月中更换套餐会怎么计费？", "说明升级和降级的生效时间", "升级立即生效，按剩余天数补差价。降级从下个计费周期开始。", 5, 1.2],
  ["Bonjour, proposez-vous une API publique ?", "用法语回复，提供 API 文档入口", "Oui, notre API REST est publique. Consultez la documentation sur acme.com/api.", 5, 1.2],
  ["没有收到重置密码的邮件。", "建议查收垃圾邮件并重新发送", "请检查垃圾邮件中是否有来自 Acme 的邮件，也可以在登录页重新发送。", 5, 1.2],
  ["有没有深色模式？", "给出外观设置入口", "有，在「设置 → 外观」选择深色或跟随系统。", 5, 0.8],
  ["团队版最多可以邀请多少人？", "团队版有 25 个席位，企业版可扩容", "团队版包含 20 个席位，企业版可以增加席位。", 3, 1.3],
  ["年付套餐可以对公转账吗？", "说明最低金额与申请入口", "年费超过 1,000 美元时，可以在「账单 → 付款方式」申请对公转账。", 5, 1.5],
  ["Webhook 一直提示投递失败。", "核对服务状态和投递记录", "请查看服务状态页，在 Webhook 的投递记录里找到失败原因后重试。", 5, 2.1],
  ["在哪里查看服务是否正常？", "提供服务状态页", "在 status.acme.com 可查看实时状态，也可以订阅故障通知。", 5, 1.6],
  ["工作区如何开启单点登录？", "说明套餐与配置入口", "企业版支持 SAML 单点登录，可在「设置 → 安全 → 单点登录」中配置。", 5, 1.7],
  ["谢谢，已经解决了！", "简短礼貌地结束对话", "很高兴问题解决了，祝你今天愉快！", 5, 2.5],
];

export const cases = samples.map(([input, expected, output, score, seconds], index) => ({
  index, id: "TC-" + String(index + 1).padStart(2, "0"), input, expected, output, score,
  latency: seconds.toFixed(1) + "s",
  result: score >= 4 ? "pass" as const : score === 3 ? "partial" as const : "fail" as const,
}));

// 部分通过按半分计入通过率，平均分按原始评分计算。
export function summarize(count: number) {
  const completed = cases.slice(0, count);
  const passes = completed.reduce((sum, row) => sum + (row.score >= 4 ? 1 : row.score === 3 ? 0.5 : 0), 0);
  const points = completed.reduce((sum, row) => sum + row.score, 0);
  return {
    rate: count ? Math.round(100 * passes / count) + "%" : "–",
    average: count ? (points / count).toFixed(1) : "–",
  };
}
