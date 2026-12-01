@AGENTS.md

## Claude Code 补充

- 项目规范只维护在 `AGENTS.md`：Codex 直接读取，Claude Code 通过上方 `@AGENTS.md` 导入。规则变更只改 `AGENTS.md`，本文件只记录 Claude Code 特有的差异，不复制规则正文。
- `AGENTS.md` 顶部的 Next.js 规则块由 `next dev` 写入并维护，只存在于 `AGENTS.md`，本文件不重复。
- shadcn MCP 的项目级配置：Claude Code 为 `.mcp.json`，Codex 为 `.codex/config.toml`，Cursor 为 `.cursor/mcp.json`。三份配置由 `npm run mcp:config` 统一生成，不单独手改。
- Figwrite MCP（`@figwright/mcp`）是本机服务，不在项目配置中。Claude Code 未连接该服务时，按 `AGENTS.md` 的 Figma 同步规范说明情况，不改用其他 Figma 集成。
