import { Download, FileText } from "lucide-react";
import type { Mail } from "./data";

export function FileMark() {
  return (
    <span className="mi-file-mark">
      <FileText size={15} strokeWidth={1.5} />
      <span>PDF</span>
    </span>
  );
}
function details(mail: Mail) {
  return mail.file ? Math.ceil(mail.file.size / 1024) + " KB" : mail.id === 2 ? "2 页，184 KB" : "1 页，96 KB";
}
export function FileCard({ mail, header = false }: { mail: Mail; header?: boolean }) {
  return (
    <>
      {mail.file ? <FileText size={18} /> : <FileMark />}
      <div>
        <strong>{mail.attachment}</strong>
        <small>{header ? "来自 " + mail.name : details(mail)}</small>
      </div>
    </>
  );
}
export function Attachment({ mail }: { mail: Mail }) {
  const { file } = mail;
  function download() {
    if (!file) {
      window.print();
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const timeline =
    mail.id === 2
      ? [
          ["1 月 13 日", "启动会议"],
          ["2 月 6 日", "线上研讨会"],
          ["3 月 3 日", "发布案例"],
        ]
      : [
          ["12 月 2 日", "$564.00"],
          ["12 月 12 日", "$480.00"],
          ["12 月 23 日", "$240.00"],
        ];
  return (
    <section className="mi-file">
      <header>
        <FileCard mail={mail} header />
        <span>{details(mail)}</span>
        <button
          className="ac-icon-btn"
          aria-label={file ? "下载附件" : "打印或另存为 PDF"}
          data-tip={file ? "下载" : "另存为 PDF"}
          onClick={download}
        >
          <Download size={15} />
        </button>
      </header>
      {!file && (
        <article>
          <h2>{mail.id === 2 ? "第一季度联合营销方案" : "12 月账单"}</h2>
          {mail.id === 2 && (
            <>
              <h3>合作构想</h3>
              <p>2 月举办一场线上研讨会，3 月发布联合案例，介绍团队如何使用 Kalos UI 搭建产品页面。</p>
              <h3>活动安排</h3>
              <ul>
                <li>研讨会持续 45 分钟，双方各派两位讲者，留出现场问答时间。</li>
                <li>撰写一篇 1,200 字的案例，包含客户访谈与改版前后的页面对比。</li>
                <li>双方通过邮件简报和三条社交媒体动态推广。</li>
              </ul>
            </>
          )}
          <h3>{mail.id === 2 ? "时间表" : "扣款明细"}</h3>
          {timeline.map(([date, value]) => (
            <div key={date}>
              <span>{date}</span>
              {value}
            </div>
          ))}
          {mail.id === 2 ? (
            <>
              <h3>人员安排</h3>
              <p>需要两名团队成员参与，预计持续六周。</p>
            </>
          ) : (
            <h3>总计 $1,284.00</h3>
          )}
        </article>
      )}
    </section>
  );
}
