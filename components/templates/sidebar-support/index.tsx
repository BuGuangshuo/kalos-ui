"use client";
import { useState } from "react";
import {
  Search,
  Inbox,
  UserRound,
  AtSign,
  MessageCircleMore,
  ChevronDown,
  Tags,
  Clock,
  Hourglass,
} from "lucide-react";
import { Action, Apps, Avatar, Dots, Fold, Group, Row, Shell, useNav } from "../sidebar-shared";
function Views() {
  const [open, set] = useState(true);
  return (
    <Group title="视图">
      <div className="ksb-projects">
        <Row name="全部会话" icon={MessageCircleMore} />
        <button
          className="ksb-action"
          aria-label={open ? "收起全部会话" : "展开全部会话"}
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          <ChevronDown />
        </button>
      </div>
      <Fold open={open}>
        <div className="ksb-tree">
          <Row name="处理中" icon={Tags} end={24} />
          <Row name="已稍后提醒" icon={Clock} end={8} />
          <Row name="等待客户回复" icon={Hourglass} end={5} />
        </div>
      </Fold>
    </Group>
  );
}
function Reply() {
  const { select } = useNav();
  return (
    <button
      className="ksb-card ksb-usage"
      title="按时 41，即将超时 3，已超时 1"
      onClick={() => select("首次响应")}
    >
      <div>
        首次响应<small>中位数 4 分钟</small>
      </div>
      <div className="ksb-meter">
        <i />
        <i />
        <i />
      </div>
      <small>
        <i />3 个即将超时
        <i />1 个已超时
      </small>
    </button>
  );
}
export function KalosSidebarSupport() {
  return (
    <Shell
      variant="support"
      title="收件箱"
      group="客户支持"
      tools={<Action icon={Search} label="搜索" />}
      footer={<Reply />}
    >
      <Row name="收件箱" icon={Inbox} end={<b>12</b>} />
      <Row name="分配给我" icon={UserRound} end={5} />
      <Row name="提及我的" icon={AtSign} end={<i className="ksb-unread" />} />
      <Row name="智能体草稿" mark={<Dots />} end={6} />
      <Views />
      <Group title="渠道">
        <Row name="电子邮件" mark={<Apps names={["gmail"]} />} end={<i className="ksb-unread" />} />
        <Row name="Slack Connect" mark={<Apps names={["slack"]} />} end={3} />
        <Row name="HubSpot 工单" mark={<Apps names={["hub"]} />} end={7} />
      </Group>
      <Group title="团队">
        {["何清", "顾远", "温言"].map((name, i) => (
          <Row
            key={name}
            name={name}
            tip={name + " · " + ["在线", "离开", "离线"][i]}
            mark={
              <span data-status={i}>
                <Avatar id={[4, 1, 5][i]} />
              </span>
            }
            end={[4, 2, null][i]}
          />
        ))}
      </Group>
    </Shell>
  );
}
