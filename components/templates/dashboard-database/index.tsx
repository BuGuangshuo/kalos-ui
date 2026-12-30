"use client";
import {useState,useRef} from "react"
import {Popover} from "@base-ui/react/popover"
import {Check,ChevronDown,ChevronLeft,ChevronRight,X,ArrowLeft} from "lucide-react"
import {WorkspaceLogo} from "@/components/ui/kalos-workspace-logo"
import {AppShell,ChatFrame,Skel,SETUP,useFrame} from "../ai-chat-shell/app-shell"
import {Icon} from "../ai-chat-shell/icons"
import {ShellMenu} from "../ai-chat-shell/menu"
import {useWorkArea} from "../ai-chat-shell/workspace"
import {useTemplateMode} from "../template-mode-context"
import {accounts,signals,Mark,Fit,Signal,Details,Welcome,ago,growthText,type Account} from "./accounts"
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "../ai-chat-shell/tokens.css";
import "../ai-chat-shell/shell.css";
import "../ai-chat-shell/menu.css";
import "../ai-chat-shell/command.css";
import "../ai-chat-shell/side-cards.css";
import "../ai-chat-shell/workspace.css";
import "./colors.css";
import "./screen.css";
const setup=[SETUP[0],{id:"database",title:"调研客户",tasks:[{id:"filter",label:"筛选客户"},{id:"review",label:"查看企业档案"},{id:"save",label:"将客户加入列表"}]},SETUP[2]]
const countries=[...new Set(accounts.map(a=>a.country))].sort((a,b)=>a.localeCompare(b,"zh-CN"))
const groups=[signals,countries]
function Filters({selected,change}:{selected:string[];change:(v:string[])=>void}){
const portal=useRef<HTMLDivElement>(null)
const [collapsed,set]=useState<number[]>([])
const toggle=(v:string)=>change(selected.includes(v)?selected.filter(x=>x!==v):[...selected,v])
return <Popover.Root><div className="db-filter" ref={portal}>
<Popover.Trigger className="db-btn"><Icon name="filter" size={15}/>筛选{!selected.length&&<ChevronDown size={12}/>}</Popover.Trigger>
 {!!selected.length&&<button className="db-filter-clear" aria-label="清空筛选" onClick={()=>change([])}><X size={12}/></button>}
</div>
<Popover.Portal container={portal}><Popover.Positioner sideOffset={6} align="start" className="db-position">
<Popover.Popup className="db-popup" initialFocus={false} aria-label="筛选客户">
<header>筛选<button disabled={!selected.length} onClick={()=>change([])}>全部清除</button>
{selected.length>0&&<div>{selected.map(v=><button key={v} onClick={()=>toggle(v)}>{v}<X size={11}/></button>)}</div>}</header>
<div className="db-options">{groups.map((values,i)=>{
const count=values.filter(x=>selected.includes(x)).length
return <section key={i}><button aria-expanded={!collapsed.includes(i)} onClick={()=>set(collapsed.includes(i)?collapsed.filter(n=>n!==i):[...collapsed,i])}><ChevronDown size={13}/>{i?"国家":"阶段"}<span>{values.length}</span>{count>0&&<small>已选 {count} 项</small>}</button>
{!collapsed.includes(i)&&values.map(v=><label key={v}><input type="checkbox" checked={selected.includes(v)} onChange={()=>toggle(v)}/><Check size={11}/>{v}</label>)}</section>})}</div>
</Popover.Popup></Popover.Positioner></Popover.Portal></Popover.Root>
}
const columns=[["name","公司"],["signal","阶段"],["people","团队人数"],["hours","发现时间"],["fit","匹配度"]] as const
type SortKey=typeof columns[number][0]
type Mode="data"|"empty"|"loading"
function Database({mode}:{mode:Mode}){
const [org,setOrg]=useState(0),[filters,setFilters]=useState<string[]>([]),[sort,setSort]=useState<SortKey>("hours"),[desc,setDesc]=useState(true)
const [page,setPage]=useState("客户"),[saved,setSaved]=useState<number[]>([]),[expanded,expand]=useState<Account|null>(null)
const {notify}=useFrame()
const rowRefs=useRef(new Map<number,HTMLButtonElement>())
const companies=["Kalos UI","Northwind","Northwind Labs"]
const logo=(i:number)=>i?<span className="db-org" data-index={i}>{i===1?"N":"◎"}</span>:<WorkspaceLogo size={18}/>
const pages=accounts.map(a=>({id:a.name,title:a.name,icon:"building" as const,content:<Details account={a} saved={saved.includes(a.id)} toggle={()=>setSaved(prev=>prev.includes(a.id)?prev.filter(id=>id!==a.id):[...prev,a.id])} open={()=>expand(a)}/>}))
const work=useWorkArea({pages:[{id:"blank",title:"客户",icon:"building",content:<Welcome/>},...pages],initialTabs:["OpenAI"]})
function show(a:Account){
if(work.tabs[0]?.page==="blank")work.close(work.tabs[0].key)
work.show(a.name)
}
const area={...work,close:(key:string)=>{if(key==="p:blank")return;work.close(key);if(work.tabs.length===1)work.show("blank")}}
const rows=accounts.filter(a=>(page!=="列表"||saved.includes(a.id))&&(page!=="产品发布"||a.signal===2)&&groups.every((values,i)=>!filters.some(x=>values.includes(x))||filters.includes(i?a.country:signals[a.signal]))).sort((a,b)=>{
const diff=sort==="name"?a.name.localeCompare(b.name):sort==="hours"?b.hours-a.hours:sort==="signal"?signals[a.signal].localeCompare(signals[b.signal],"zh-CN"):a[sort]-b[sort]
return desc?-diff:diff
})
const loading=mode==="loading",data=mode==="data"
return <AppShell workspace="Kalos UI" setup={setup} panelWidth={{default:380}} panelTitle="客户档案" workArea={area} active={page}
nav={[{label:"调研助手",icon:"telescope"}]}
navGroup={[{label:"数据库",items:[{label:"客户",icon:"building"},{label:"联系人",icon:"users"},{label:"投资人",icon:"coins"}]},{label:"阶段",items:[{label:"产品发布",icon:"rocket"},{label:"列表",icon:"listBullet"},{label:"仪表盘",icon:"grid"}]}]}
onNavigate={name=>{if(["客户","列表","产品发布"].includes(name)){setPage(name);setFilters([]);expand(null)}else notify(name)}}>
{expanded?<div className="db-expanded"><button autoFocus onClick={()=>{const id=expanded.id;expand(null);requestAnimationFrame(()=>rowRefs.current.get(id)?.focus())}}><ArrowLeft size={15}/>返回{page}</button>{pages[expanded.id].content}</div>:<>
<div className="db-head">{page}<span>/</span><b>数据库</b></div>
<div className="db-tools"><ShellMenu items={companies.map((label,i)=>({label,logo:logo(i),checked:org===i,onSelect:()=>setOrg(i)}))} trigger={<button className="db-btn db-company">{logo(org)}{companies[org]}<ChevronDown size={12}/></button>}/><i/>{data&&<Filters selected={filters} change={setFilters}/>}</div>
<div className="db-scroll"><table aria-label="客户数据库" aria-busy={loading}>
<thead><tr><th>#</th>{columns.map(([key,label])=><th key={key} aria-sort={sort===key?(desc?"descending":"ascending"):"none"}><button disabled={loading} onClick={()=>{setSort(key);setDesc(key===sort?!desc:key!=="name"&&key!=="signal")}}>{label}{sort===key&&!loading&&<ChevronDown size={12} style={{rotate:desc?"0deg":"180deg"}}/>}</button></th>)}</tr></thead>
<tbody>{loading?Array.from({length:6},(_,i)=><tr key={i}>{[12,120,96,60,70,44].map((w,j)=><td key={w}>{j===1?<div className="db-line"><Skel width={34} height={34} radius={9}/><div><Skel width={120} height={10}/><Skel width={80} height={8}/></div></div>:<Skel width={w} height={j===2?22:9}/>}</td>)}</tr>):!data||!rows.length?<tr><td className="db-empty" colSpan={6}>{!data?"暂无客户，调研助手发现新的阶段信息后会自动添加。":filters.length?<button onClick={()=>setFilters([])}>没有符合条件的客户，清空筛选</button>:"暂无客户"}</td></tr>:rows.map((a,i)=><tr key={a.name} className="db-row" onClick={()=>show(a)}>
<td>{i+1}</td><td><button className="db-line" aria-pressed={work.active==="p:"+a.name} ref={el=>{if(el)rowRefs.current.set(a.id,el);else rowRefs.current.delete(a.id)}}><Mark id={a.id}/><span><b>{a.name}</b><small>{a.country}</small></span></button></td>
<td><Signal value={a.signal}/></td><td><b>{a.people.toLocaleString("en-US")}</b><small className={a.growth<0?"db-loss":""}>{growthText(a.growth)}</small></td>
<td><div className="db-found">{ago(a.hours)}</div></td><td><Fit value={a.fit}/></td></tr>)}</tbody></table>
{data&&rows.length>0&&<div className="db-pages">1–{rows.length}，共 {rows.length} 家客户<span>第 1 页，共 1 页</span><button aria-label="上一页" disabled><ChevronLeft size={14}/></button><button aria-label="下一页" disabled><ChevronRight size={14}/></button></div>}</div></>}
</AppShell>
}
export function KalosDashboardDatabase({mode}:{mode?:Mode}={}){
const preview=useTemplateMode()
const state=mode??(preview.mode==="loading"||preview.mode==="empty"?preview.mode:"data")
return <ChatFrame className="db-screen"><Database mode={state}/></ChatFrame>
}
