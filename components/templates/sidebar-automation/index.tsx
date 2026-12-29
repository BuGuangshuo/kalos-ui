"use client";
import { House, Workflow, CirclePlay, Plug, LayoutGrid } from "lucide-react";
import { Apps, Create, Heading, Row, Shell, useNav } from "../sidebar-shared";
const flows = [
  ["新线索同步至 HubSpot", ["gmail", "hub"], "ssssfssr"],
  ["支持邮件分流", ["ai"], "sssssssr"],
  ["Stripe 退款通知 Slack", ["stripe", "slack"], "ssskssss"],
  ["每周摘要同步至 Notion", ["notion", "slack"], "skssfsfs"],
  ["发票同步", ["stripe", "notion"], ""],
] as const;
function Usage() {
  const { select } = useNav();
  return (
    <div className="ksb-card ksb-usage">
      <div>
        任务运行
        <span>
          8,420 <small>/ 10,000</small>
        </span>
      </div>
      <div className="ksb-meter">
        <i style={{ width: "84.2%" }} />
      </div>
      <div>
        <small>1 月 1 日重置</small>
        <button onClick={() => select("升级")}>升级</button>
      </div>
    </div>
  );
}
export function KalosSidebarAutomation() {
  return (
    <Shell variant="automation" title={flows[0][0]} group="工作流" section="工作流平台" footer={<Usage />}>
      <Create />
      <Row name="首页" icon={House} />
      <Row name="工作流" icon={Workflow} end={12} />
      <Row
        name="运行记录"
        mark={
          <span className="ksb-live">
            <CirclePlay />
          </span>
        }
        end={<b>2</b>}
      />
      <Row name="连接" icon={Plug} end={9} />
      <Row name="模版" icon={LayoutGrid} />
      <Heading label="添加工作流">置顶</Heading>
      {flows.map(([name, apps, runs]) => {
        const summary = ["成功", "失败", "跳过", "运行中"]
          .map((text, i) => {
            const n = runs.split("sfkr"[i]).length - 1;
            return n ? text + " " + n : "";
          })
          .filter(Boolean)
          .join("，");
        return (
          <div className="ksb-flow" data-paused={!runs} key={name}>
            <Row
              name={name}
              group="工作流"
              tip={name + " · " + (summary || "已暂停")}
              mark={<Apps names={[...apps]} />}
              end={
                runs ? (
                  <span className="ksb-bars" aria-label={summary}>
                    {[...runs].map((v, i) => (
                      <i key={i} data-run={v} />
                    ))}
                  </span>
                ) : (
                  "已暂停"
                )
              }
            />
          </div>
        );
      })}
    </Shell>
  );
}
