import { Skel } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";
import { FileGlyph } from "../ai-chat-shell/workspace";
import { Activity } from "./activity";

type Row = { name: string; time: string };
export function Rows({
  items,
  files = false,
  open,
  loading = false,
}: {
  items: Row[];
  files?: boolean;
  open: (name: string) => void;
  loading?: boolean;
}) {
  return (
    <div className="ao-list">
      {items.map(({ name, time }, i) => {
        const split = files ? name.lastIndexOf(".") : name.length;
        return loading ? (
          <div key={name} className="ao-row">
            <Skel width={18} height={18} />
            <Skel width={(files ? [136, 164, 148] : [180, 212, 156])[i]} height={10} />
            <Skel width={[40, 48, 36][i]} height={8} />
          </div>
        ) : (
          <button type="button" key={name} className="ao-row" onClick={() => open(name)}>
            <span className="ao-mark">{files ? <FileGlyph name={name} /> : <Icon name="chat" size={12} />}</span>
            <span className="ao-title">
              <span>{name.slice(0, split)}</span>
              {name.slice(split)}
            </span>
            <small>{time}</small>
          </button>
        );
      })}
    </div>
  );
}

export function Board({
  loading,
  empty,
  chats,
  files,
  openChat,
  openFile,
  more,
}: {
  loading: boolean;
  empty: boolean;
  chats: Row[];
  files: Row[];
  openChat: (name: string) => void;
  openFile: (name: string) => void;
  more: (name: string) => void;
}) {
  if (empty)
    return (
      <div className="ao-empty">
        <span>
          <Icon name="activity" size={18} />
        </span>
        <h2>暂无记录</h2>
        <p>首次对话后，这里会显示活跃度、最近对话、用量和生成的文件。</p>
        <button
          type="button"
          onClick={(e) =>
            e.currentTarget.closest(".ac-start")?.querySelector<HTMLTextAreaElement>("textarea:not([inert])")?.focus()
          }
        >
          <Icon name="chatAdd" size={14} />
          开始对话
        </button>
      </div>
    );
  function list(isFile: boolean) {
    const items = isFile ? files : chats;
    return (
      <section className="ao-card ao-wide">
        <h2>
          <Icon name={isFile ? "note" : "clock"} size={14} />
          {isFile ? "生成的文件" : "最近对话"}
          {!loading && (
            <button type="button" onClick={() => more(isFile ? "文件夹" : "最近对话")}>
              另有 {items.length - 3} {isFile ? "个" : "条"}
            </button>
          )}
        </h2>
        <Rows items={items.slice(0, 3)} files={isFile} loading={loading} open={isFile ? openFile : openChat} />
      </section>
    );
  }
  return (
    <div className="ao-board" aria-busy={loading} aria-label={loading ? "正在加载助手概览" : "助手概览"}>
      <Activity loading={loading} />
      {list(false)}
      <section className="ao-card">
        <h2>
          <Icon name="activity" size={14} />
          用量
        </h2>
        <div className="ao-value">
          {loading ? (
            <Skel width={136} height={14} />
          ) : (
            <>
              1,284 <small>/ 2,000 积分</small>
            </>
          )}
        </div>
        <div
          className="ao-meter"
          role={loading ? undefined : "meter"}
          aria-label="已用积分"
          aria-valuenow={1284}
          aria-valuemin={0}
          aria-valuemax={2000}
        >
          {!loading && <i />}
        </div>
        <div className="ao-reset">{loading ? <Skel width={72} height={8} /> : "12 月 1 日重置"}</div>
      </section>
      {list(true)}
      <section className="ao-card">
        <h2>
          <Icon name="calendar" size={14} />
          本月
        </h2>
        <div className="ao-stats">
          {["对话", "生成文件"].map((label, i) => (
            <div key={label}>
              {label}
              <div className="ao-value">
                {loading ? (
                  <Skel width={i ? 28 : 36} height={14} />
                ) : (
                  <>
                    {i ? 14 : 36}
                    <span aria-label={i ? "比上月减少 3 个" : "比上月增加 12 次"}>{i ? "−3" : "+12"}</span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
