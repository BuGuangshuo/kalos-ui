import { useEffect, useRef, useState } from "react";
import {
  Star,
  ChevronDown,
  Clock,
  Trash2,
  LibraryBig,
  Mail as Envelope,
  MailOpen,
  CornerUpRight,
  Send,
  Check,
  X,
} from "lucide-react";
import { useWorkAreaContext } from "../ai-chat-shell/workspace";
import { MailIcon } from "./mail-icons";
import { ShellMenu } from "../ai-chat-shell/menu";
import { Avatar, Label, Mark, assignmentItems, ChannelIcon, OwnerIcon } from "./parts";
import { FileButton, Pixel, type SendMail } from "./compose";
import { FileCard } from "./attachment";
import { elapsed, groups, suggestion, type Mail } from "./data";

const history = [
  "你好，我们正在规划明年的预算。能否发一份团队版续费 25 个席位的报价？",
  "江月，你好，25 个席位的报价为每年 48,000 美元，和今年相同。预算审批还需要其他资料吗？",
  "谢谢，报价包含新的报表功能吗？",
  "包含，续签后可以直接使用。",
];
const summary: Record<number, string> = {
  8: "共三笔扣款，金额均符合预期。",
  9: "账户访问权限已恢复，工单已关闭。",
  10: "三个界面修复已合并至主分支。",
  11: "许晴已确认参加周一的计划会议。",
};
export function EmptyPanel() {
  return (
    <div className="mi-no-mail">
      <div>
        <Envelope />
        <span>
          <Mark group={1} />
        </span>
        <MailOpen />
      </div>
      <strong>尚未打开邮件</strong>
      <p>选择邮件查看内容和助手建议</p>
    </div>
  );
}

export function Reader({
  mail,
  account,
  send,
  update,
  drafting,
  navigate,
}: {
  mail: Mail;
  account: string;
  send: SendMail;
  update: (patch: Partial<Mail>) => void;
  drafting: boolean;
  navigate: (page: string) => void;
}) {
  const area = useWorkAreaContext();
  const [edited, edit] = useState<string>();
  const [file, setFile] = useState<File>();
  const [writing, write] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const busy = writing || drafting;
  const text = edited ?? (busy ? "" : (mail.draft ?? ""));
  const previous = mail.id === 1 ? history : [];
  const replies = mail.replies ?? [];
  const ready = !!text.trim() && !busy;
  useEffect(() => {
    if (!writing) return;
    const timer = setTimeout(() => {
      update({ draft: suggestion(mail) });
      edit(undefined);
      write(false);
    }, 1100);
    return () => clearTimeout(timer);
  }, [writing, mail, update]);
  useEffect(() => {
    if (replies.length) thread.current?.scrollTo({ top: thread.current.scrollHeight, behavior: "smooth" });
  }, [replies.length]);
  function submit() {
    if (!ready) return;
    send(mail.name, mail.email, "回复：" + mail.subject, text, file);
    update({ draft: undefined, replies: [...replies, text] });
    edit("");
    setFile(undefined);
  }
  const restore = mail.folder === "归档" || mail.folder === "稍后处理";
  const actions = [
    {
      title: restore ? "移回收件箱" : "归档",
      icon: LibraryBig,
      run: () => update({ folder: restore ? undefined : "归档" }),
    },
    { title: "删除", icon: Trash2, run: () => update({ folder: "删除" }) },
    {
      title: mail.unread ? "标为已读" : "标为未读",
      icon: mail.unread ? MailOpen : Envelope,
      run: () => update({ unread: !mail.unread }),
    },
    { title: "推迟到明天", icon: Clock, run: () => update({ folder: "稍后处理" }) },
    { title: mail.star ? "取消星标" : "添加星标", icon: Star, run: () => update({ star: !mail.star }) },
    { title: "转发", icon: CornerUpRight, run: () => area?.show("forward" + mail.id) },
  ];
  const needs = mail.group === 0 && !replies.length;
  const note = needs ? mail.note : mail.group === 2 ? summary[mail.id] : undefined;
  return (
    <div className="mi-reader">
      <div className="mi-actions">
        {actions.map(({ title, icon: Icon, run }) => (
          <button key={title} className="ac-icon-btn" data-tip={title} aria-label={title} onClick={run}>
            {Icon === LibraryBig ? (
              <MailIcon name="archive" />
            ) : Icon === CornerUpRight ? (
              <MailIcon name="forward" />
            ) : Icon === Envelope ? (
              <MailIcon name="mail" />
            ) : (
              <Icon strokeWidth={1.65} size={16} className={Icon === Star && mail.star ? "mi-star" : ""} />
            )}
          </button>
        ))}
      </div>
      <div className="mi-thread" ref={thread}>
        <h2 dir="auto">{mail.subject}</h2>
        <div className="mi-meta">
          <Mark group={mail.group} />
          {groups[mail.group]}
          <Label label={mail.label} />
        </div>
        <div className="mi-routing">
          <button className="mi-route" aria-label={"查看渠道：" + mail.channel} onClick={() => navigate(mail.channel)}>
            <ChannelIcon name={mail.channel} />
            {mail.channel}
          </button>
          <ShellMenu
            items={assignmentItems(mail, update)}
            trigger={
              <button className="mi-route" aria-label={"分配给：" + mail.owner}>
                <OwnerIcon name={mail.owner} />
                {mail.owner}
                <ChevronDown size={12} />
              </button>
            }
          />
        </div>
        {[...previous, mail.body, ...replies].map((body, i) => {
          const sent = i > previous.length;
          const me = sent || i % 2 === 1 || mail.folder === "已发送";
          return (
            <article key={i} data-me={me || undefined} data-sent={sent || undefined}>
              <header>
                {me ? <Avatar /> : <Avatar contact={mail} />}
                <div>
                  <div>
                    <strong dir="auto">{me ? "我" : mail.name}</strong>
                    {!me && <small title={mail.email}>{mail.email}</small>}
                  </div>
                  <small>发给 {me ? mail.name : account}</small>
                </div>
                <small>
                  {sent ? (
                    <>
                      <Check size={11} />
                      刚刚发送
                    </>
                  ) : i < previous.length ? (
                    [6, 5, 3, 2][i] + " 天前"
                  ) : (
                    elapsed(mail.minutes)
                  )}
                </small>
              </header>
              <p>{body}</p>
              {i === previous.length && mail.attachment && (
                <button className="mi-attachment" onClick={() => area?.show("file" + mail.id)}>
                  <FileCard mail={mail} />
                </button>
              )}
            </article>
          );
        })}
      </div>
      {note && (
        <aside className="mi-note" data-summary={!needs || undefined}>
          <div>
            <Mark group={mail.group} />
            {needs ? "需要你处理的原因" : "摘要"}
          </div>
          {note}
        </aside>
      )}
      <div className="mi-editor mi-reply">
        <div className="mi-meta">
          <MailIcon name="reply" size={14} />
          <span className="mi-person">
            <Avatar contact={mail} />
            {mail.name}
          </span>
          {(busy || (mail.draft && edited === undefined)) && (
            <span className="mi-agent" role="status">
              <Pixel />
              {busy ? "正在起草" : "由助手起草"}
            </span>
          )}
        </div>
        <textarea
          aria-label="回复正文"
          placeholder={busy ? "正在起草回复…" : "回复 " + mail.name + "…"}
          className={mail.draft && edited === undefined && !busy ? "mi-arrive" : ""}
          value={text}
          readOnly={busy}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          onChange={(e) => edit(e.target.value)}
        />
        {file && (
          <button className="mi-upload" onClick={() => setFile(undefined)}>
            {file.name}
            <X size={12} />
          </button>
        )}
        <footer>
          <FileButton file={file} change={setFile} />
          {!text && needs && !busy && (
            <button className="mi-write" onClick={() => write(true)}>
              <Pixel />
              起草回复
            </button>
          )}
          <button className="mi-btn mi-primary" onClick={submit} disabled={!ready}>
            发送
            <Send size={13} strokeWidth={1.6} />
          </button>
        </footer>
      </div>
    </div>
  );
}
