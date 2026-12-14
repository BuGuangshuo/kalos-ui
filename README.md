<p align="center">
  <a href="https://kalosui.vercel.app"><img src="./public/readme/hero.png" alt="UI for AI agents. React components for agent runs, tool calls, approvals and chat." width="100%"></a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-111111?style=flat-square"></a>
  <a href="https://kalosui.vercel.app/docs/registry"><img alt="shadcn registry" src="https://img.shields.io/badge/shadcn-registry-111111?style=flat-square"></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-111111?style=flat-square">
  <img alt="58 free items" src="https://img.shields.io/badge/free%20items-58-2f6bff?style=flat-square">
  <a href="https://github.com/BuGuangshuo/kalos-ui/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/BuGuangshuo/kalos-ui?style=flat-square&color=111111"></a>
</p>

<p align="center">
  <a href="https://kalosui.vercel.app"><b>Website</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/components"><b>Browse components</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/templates"><b>Templates</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/docs/getting-started"><b>Docs</b></a>
  &nbsp;·&nbsp;
  <a href="#install"><b>Install</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/BuGuangshuo/kalos-ui/blob/main/README.zh-CN.md"><b>简体中文</b></a>
</p>

**UI for AI agents.** Kalos UI is a source-first React library for agent runs, tool calls, approvals and chat, alongside the components and full-page templates those products need. Install individual items with the CLI or shadcn registry, then make the source your own. It supports Next.js, Vite and React Router, with TypeScript, Tailwind CSS v4 and Base UI.
## Showcase

Static previews from the [Kalos UI component catalog](https://kalosui.vercel.app/components). Open an item to explore its interactions, source and API.

<table>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/components/pricing-plans"><img src="./public/readme/pricing-plans.webp" alt="Pricing Plans block with billing controls, tier cards, limits and included features" width="100%"></a>
<br><a href="https://kalosui.vercel.app/components/pricing-plans"><b>Pricing Plans</b></a><br>
<sub>Plans, billing cycles and feature limits</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/components/task-board"><img src="./public/readme/task-board.webp" alt="Task Board block with tasks arranged across four status columns" width="100%"></a>
<br><a href="https://kalosui.vercel.app/components/task-board"><b>Task Board</b></a><br>
<sub>Search, filter and move tasks across a board</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/components/kalos-permission-request"><img src="./public/readme/permission-request.webp" alt="Permission Request card with proposed file changes and permission choices" width="100%"></a>
<br><a href="https://kalosui.vercel.app/components/kalos-permission-request"><b>Permission Request</b></a><br>
<sub>Review a proposed action before it runs</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/components/agent-overview"><img src="./public/readme/agent-overview.webp" alt="Agent Overview charts for calls, time, tokens, response time, migration and scheduling" width="100%"></a>
<br><a href="https://kalosui.vercel.app/components/agent-overview"><b>Agent Overview</b></a><br>
<sub>Monitor an agent run and its usage</sub>
</td>
</tr>
</table>

### Template previews

Open a template to switch themes and inspect its source.

<table>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-01"><img src="./public/templates/dashboard-01-light.webp" alt="Dashboard 01 light preview" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-01"><b>Dashboard 01</b></a> · Dashboard
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/ai-chat-01"><img src="./public/templates/ai-chat-01-light.webp" alt="AI Chat 01 light preview" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/ai-chat-01"><b>AI Chat 01</b></a> · Assistant home
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/ai-chat-02"><img src="./public/templates/ai-chat-02-light.webp" alt="AI Chat 02 light preview" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/ai-chat-02"><b>AI Chat 02</b></a> · Two-sidebar chat
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/ai-chat-03"><img src="./public/templates/ai-chat-03-light.webp" alt="AI Chat 03 light preview" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/ai-chat-03"><b>AI Chat 03</b></a> · Agent conversation
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/ai-chat-04"><img src="./public/templates/ai-chat-04-light.webp" alt="AI Chat 04 light preview" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/ai-chat-04"><b>AI Chat 04</b></a> · Agent management
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/ai-chat-05"><img src="./public/templates/ai-chat-05-light.webp" alt="AI Chat 05 light preview" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/ai-chat-05"><b>AI Chat 05</b></a> · Workflow builder
</td>
</tr>
</table>

## Contents

- [Why Kalos UI](#why-kalos-ui)
- [Choose the UI for your workflow](#choose-the-ui-for-your-workflow)
- [Install](#install)
- [Usage](#usage)
- [Use it with AI tools](#use-it-with-ai-tools)
- [Components](#components)
- [Agent UI](#agent-ui)
- [Blocks](#blocks)
- [Templates](#templates)
- [Motion](#motion)
- [Contributing](#contributing)
- [License](#license)
## Why Kalos UI

- **Built for agent products.** Conversation, thinking, context, decisions and permission requests sit alongside everyday product UI.
- **Source you can change.** Install the React and CSS source into your project and adapt it to your data and product.
- **One registry across frameworks.** Use the same Base UI components with Next.js, Vite or React Router.
- **Real interaction states.** Components include working keyboard behavior, focus handling, validation, loading and disabled states where they apply.
- **A consistent design system.** Shared semantic tokens support light and dark themes, compact controls and responsive layouts.
- **From controls to complete screens.** Install a single component, a Block or a full-page template.

## Choose the UI for your workflow

Kalos UI supplies the presentation layer. Your application remains responsible for runtime data, model and tool connections, authorization and persistence.

- **Agent UI** presents streamed responses, thinking steps, context usage, decisions and permission requests. Browse the [Agent UI catalog](https://kalosui.vercel.app/components/type/agent).
- **AI chat** combines [AI Answer](https://kalosui.vercel.app/components/kalos-ai-answer), [Thinking State](https://kalosui.vercel.app/components/kalos-thinking-state), [Response Stream](https://kalosui.vercel.app/components/kalos-response-stream) and [Context Window](https://kalosui.vercel.app/components/kalos-context-window).
- **Product UI** combines forms, tables, menus and status feedback from the [component catalog](https://kalosui.vercel.app/components).
- **Full screens** start from a [dashboard or AI chat template](https://kalosui.vercel.app/templates), then customize its source.

## Install

### Requirements

- **React 19** and TypeScript
- **Next.js, Vite or React Router**
- **Tailwind CSS v4** and a configured `@/*` import alias for the shadcn registry
- **Node.js 20.18.1 or later** to run the CLI

### Create a project

Run the CLI in the directory where you want the project created, then select Next.js, Vite or React Router and a package manager:

```bash
npx kalosui@latest init
```

### Add to an existing project

Run from your project root. Add any component, Block or template by its install name:

```bash
npx kalosui@latest add button card
npx kalosui@latest add pricing-plans
npx kalosui@latest add permission-request
npx kalosui@latest add dashboard-01
```

The CLI detects your framework and package manager and keeps your current theme, source directory and alias. Installed items use Base UI. See [Quick start](https://kalosui.vercel.app/docs/getting-started) for setup details.

### Use the shadcn registry

Add the Kalos UI namespace to `components.json`:

```json
{
  "registries": {
    "@kalos-ui": "https://kalosui.vercel.app/r/{name}.json"
  }
}
```

Then install an item by name:

```bash
npx shadcn@latest add @kalos-ui/kalos-button
npx shadcn@latest add @kalos-ui/kalos-permission-request
```

You can also use a direct registry URL:

```bash
npx shadcn@latest add https://kalosui.vercel.app/r/kalos-all.json
```

## Usage

Install the component, import its source and compose it in your React UI:

```tsx
"use client";

import { KalosButton } from "@/components/ui/kalos-button";

export function SaveButton() {
  return <KalosButton onClick={() => console.log("Saved")}>Save changes</KalosButton>;
}
```

Every component page includes an interactive preview, install command, source and API reference. In Next.js App Router, put event handlers such as `onClick` inside a Client Component.

## Use it with AI tools

### Agent Skills

Install the [Kalos UI Skill](https://kalosui.vercel.app/docs/skills) so coding assistants can identify the project framework, find the right registry item and follow the component API:

```bash
npx skills add BuGuangshuo/kalos-ui --skill kalos-ui
```

### MCP

Kalos UI works with the [shadcn MCP server](https://kalosui.vercel.app/docs/mcp). Configure it in Claude Code, Cursor or Codex to search the registry, read component details and generate installation commands. The MCP connection uses the same Base UI registry as the CLI.

## Components

The component catalog covers forms, navigation, content, actions and feedback. Each row links to its preview, source and API.

| Name | What it is | Install |
| --- | --- | --- |
| [Button](https://kalosui.vercel.app/components/kalos-button) | Primary, secondary, outline, danger and loading states. | `npx kalosui@latest add button` |
| [Command Menu](https://kalosui.vercel.app/components/kalos-command-menu) | Search grouped actions and run them from the keyboard. | `npx kalosui@latest add command-menu` |
| [Dropdown Menu](https://kalosui.vercel.app/components/kalos-dropdown-menu) | Menus for actions, choices, shortcuts and submenus. | `npx kalosui@latest add dropdown-menu` |
| [Popover](https://kalosui.vercel.app/components/kalos-popover) | A floating surface for compact content and forms. | `npx kalosui@latest add popover` |
| [Form](https://kalosui.vercel.app/components/kalos-form) | A validated form with text, selection and toggle fields. | `npx kalosui@latest add form` |
| [Stepper Form](https://kalosui.vercel.app/components/kalos-stepper-form) | A multi-step form with validation and review. | `npx kalosui@latest add stepper-form` |
| [Text Input](https://kalosui.vercel.app/components/kalos-input) | A labeled text field with optional hints and validation. | `npx kalosui@latest add input` |
| [Text Area](https://kalosui.vercel.app/components/kalos-text-area) | An auto-growing text area with an optional character count. | `npx kalosui@latest add text-area` |
| [Dropzone](https://kalosui.vercel.app/components/kalos-dropzone) | Upload multiple files with progress and retry states. | `npx kalosui@latest add dropzone` |
| [Number Input](https://kalosui.vercel.app/components/kalos-number-input) | A localized number field with step controls and limits. | `npx kalosui@latest add number-input` |
| [Color Picker](https://kalosui.vercel.app/components/kalos-color-picker) | Choose colors with a wheel, sliders or color values. | `npx kalosui@latest add color-picker` |
| [OTP Input](https://kalosui.vercel.app/components/kalos-otp-input) | A segmented verification field with paste and resend support. | `npx kalosui@latest add otp-input` |
| [Date Picker](https://kalosui.vercel.app/components/kalos-date-picker) | Choose a date with limits and keyboard navigation. | `npx kalosui@latest add date-picker` |
| [Range Picker](https://kalosui.vercel.app/components/kalos-date-range-picker) | Choose a date range with presets and a calendar. | `npx kalosui@latest add date-range-picker` |
| [Time Picker](https://kalosui.vercel.app/components/kalos-time-picker) | Type or choose a time with 12 or 24-hour formatting. | `npx kalosui@latest add time-picker` |
| [Card](https://kalosui.vercel.app/components/kalos-card) | A surface for content, icons and optional actions. | `npx kalosui@latest add card` |
| [Hover Card](https://kalosui.vercel.app/components/kalos-hover-card) | Preview a person or file on hover or keyboard focus. | `npx kalosui@latest add hover-card` |
| [Table](https://kalosui.vercel.app/components/kalos-table) | A spreadsheet-style table with editing, sorting and filters. | `npx kalosui@latest add table` |
| [Badge](https://kalosui.vercel.app/components/kalos-badge) | Lightweight labels for statuses, counts and categories. | `npx kalosui@latest add badge` |
| [Switch](https://kalosui.vercel.app/components/kalos-switch) | A two-state control for settings that apply immediately. | `npx kalosui@latest add switch` |
| [Checkbox](https://kalosui.vercel.app/components/kalos-checkbox) | Select one or more options, including an indeterminate state. | `npx kalosui@latest add checkbox` |
| [Segmented](https://kalosui.vercel.app/components/kalos-segmented-control) | Switch between related options with a sliding indicator. | `npx kalosui@latest add segmented-control` |
| [Breadcrumb](https://kalosui.vercel.app/components/kalos-breadcrumb) | Show the current page in a navigable hierarchy. | `npx kalosui@latest add breadcrumb` |
| [Pagination](https://kalosui.vercel.app/components/kalos-pagination) | Navigate a paginated list with page-size controls. | `npx kalosui@latest add pagination` |
| [Accordion](https://kalosui.vercel.app/components/kalos-accordion) | Expand and collapse content in a compact layout. | `npx kalosui@latest add accordion` |
| [Dialog](https://kalosui.vercel.app/components/kalos-dialog) | A modal surface with managed focus and close behavior. | `npx kalosui@latest add dialog` |
| [Drawer](https://kalosui.vercel.app/components/kalos-drawer) | A draggable side panel for forms and focused tasks. | `npx kalosui@latest add drawer` |
| [Alert Dialog](https://kalosui.vercel.app/components/kalos-alert-dialog) | Ask for confirmation before a consequential action. | `npx kalosui@latest add alert-dialog` |
| [Select](https://kalosui.vercel.app/components/kalos-select) | Choose one option with keyboard navigation and search by typing. | `npx kalosui@latest add select` |
| [Combobox](https://kalosui.vercel.app/components/kalos-combobox) | Search grouped options, select multiple values or create one. | `npx kalosui@latest add combobox` |
| [Empty State](https://kalosui.vercel.app/components/kalos-empty-state) | Show what to do when a list has no matching items. | `npx kalosui@latest add empty-state` |
| [Tooltip](https://kalosui.vercel.app/components/kalos-tooltip) | Reveal a short label on hover or keyboard focus. | `npx kalosui@latest add tooltip` |
| [Progress](https://kalosui.vercel.app/components/kalos-progress) | Show task progress with a labeled value. | `npx kalosui@latest add progress` |
| [Toast](https://kalosui.vercel.app/components/kalos-toast) | Show a brief status with optional actions and async updates. | `npx kalosui@latest add toast` |
| [Skeleton](https://kalosui.vercel.app/components/kalos-skeleton) | Keep a content layout visible while data loads. | `npx kalosui@latest add skeleton` |
| [Spinner](https://kalosui.vercel.app/components/kalos-spinner) | Show ongoing work with a lightweight loading indicator. | `npx kalosui@latest add spinner` |
| [Notification](https://kalosui.vercel.app/components/kalos-notification) | Stack dismissible notices with optional actions. | `npx kalosui@latest add notification` |
| [Avatar](https://kalosui.vercel.app/components/kalos-avatar-stack) | Show people as photos, initials and grouped avatars. | `npx kalosui@latest add avatar-stack` |
| [File Tree](https://kalosui.vercel.app/components/kalos-file-tree) | Browse or edit nested folders and files. | `npx kalosui@latest add file-tree` |

## Agent UI

React UI for agent answers, thinking, collaboration, context, decisions and permission boundaries. These components can be combined with your runtime and tool integrations.

| Name | What it is | Install |
| --- | --- | --- |
| [AI Answer](https://kalosui.vercel.app/components/kalos-ai-answer) | Stream an AI answer with citations and reply actions. | `npx kalosui@latest add ai-answer` |
| [Thinking State](https://kalosui.vercel.app/components/kalos-thinking-state) | Show elapsed thinking time, sources and process steps. | `npx kalosui@latest add thinking-state` |
| [Response Stream](https://kalosui.vercel.app/components/kalos-response-stream) | Stream, stop, resume and retry an agent response. | `npx kalosui@latest add response-stream` |
| [Collaboration Stream](https://kalosui.vercel.app/components/kalos-collaboration-stream) | Show agent messages, handoffs, attachments and replies. | `npx kalosui@latest add collaboration-stream` |
| [Context Window](https://kalosui.vercel.app/components/kalos-context-window) | Inspect token usage, attached files and conversation history. | `npx kalosui@latest add context-window` |
| [Decision Card](https://kalosui.vercel.app/components/kalos-decision-card) | Present choices for approval, deferral or follow-up. | `npx kalosui@latest add decision-card` |
| [Permission Request](https://kalosui.vercel.app/components/kalos-permission-request) | Review a proposed action and choose its permission scope. | `npx kalosui@latest add permission-request` |

## Blocks

Blocks are larger, composed UI pieces that install with one command. The catalog groups eight items under Blocks. Six are standalone Block bundles, while Breakdown Chart and Usage Meter are catalog components.

| Name | What it is | Install |
| --- | --- | --- |
| [Pricing Plans](https://kalosui.vercel.app/components/pricing-plans) | Compare plans, billing cycles, limits and included features. | `npx kalosui@latest add pricing-plans` |
| [Logo Marquee](https://kalosui.vercel.app/components/logo-marquee) | A pair of logo rows that loop in opposite directions. | `npx kalosui@latest add logo-marquee` |
| [Invoice & Credit Note](https://kalosui.vercel.app/components/invoice-credit) | Review invoices and credit notes, edit credits and issue them. | `npx kalosui@latest add invoice-credit` |
| [Testimonial Wall](https://kalosui.vercel.app/components/testimonial-wall) | Browse customer quotes in independently scrolling columns. | `npx kalosui@latest add testimonial-wall` |
| [Task Board](https://kalosui.vercel.app/components/task-board) | Search, filter, reorder and move tasks across status columns. | `npx kalosui@latest add task-board` |
| [Agent Overview](https://kalosui.vercel.app/components/agent-overview) | Monitor tool calls, time, token usage, latency and schedules. | `npx kalosui@latest add agent-overview` |
| [Breakdown Chart](https://kalosui.vercel.app/components/kalos-breakdown-chart) | Compare grouped values in a stacked chart and table. | `npx kalosui@latest add breakdown-chart` |
| [Usage Meter](https://kalosui.vercel.app/components/kalos-usage-meter) | Track usage, category mix and plan limits over time. | `npx kalosui@latest add usage-meter` |

## Templates

Templates provide full-page React UI. Each installs independently and can be edited after installation.

| Template | Includes | Install |
| --- | --- | --- |
| [Dashboard 01](https://kalosui.vercel.app/templates/dashboard-01) | Analytics dashboard with charts, metrics and navigation | `npx kalosui@latest add dashboard-01` |
| [AI Chat 01](https://kalosui.vercel.app/templates/ai-chat-01) | Assistant home with suggested prompts and chat entry | `npx kalosui@latest add ai-chat-01` |
| [AI Chat 02](https://kalosui.vercel.app/templates/ai-chat-02) | AI conversation with a two-sidebar workspace | `npx kalosui@latest add ai-chat-02` |
| [AI Chat 03](https://kalosui.vercel.app/templates/ai-chat-03) | Agent conversation with task progress and decisions | `npx kalosui@latest add ai-chat-03` |
| [AI Chat 04](https://kalosui.vercel.app/templates/ai-chat-04) | Agent roster, recent tasks and run controls | `npx kalosui@latest add ai-chat-04` |
| [AI Chat 05](https://kalosui.vercel.app/templates/ai-chat-05) | Workflow canvas with editable nodes, branches and test runs | `npx kalosui@latest add ai-chat-05` |

## Motion

Motion is part of the interaction: prices roll when billing changes, logo rows loop continuously, testimonials scroll independently, AI responses stream into the conversation, and selection backgrounds glide between options. Timers and animation loops are cleaned up with their components.

## Contributing

Issues and pull requests are welcome. To run the site locally:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Before submitting code changes, run the relevant checks. The project guidance in [AGENTS.md](./AGENTS.md) covers registry generation, design tokens and validation.

## License

Kalos UI registry components use the [MIT License](./LICENSE). Base UI and other upstream dependencies retain their respective licenses. Preview logos and names belong to their owners and appear as sample content.

---

<div align="center">

If Kalos UI saves you time, a ⭐ helps others find it.

Made by [BuGuangshuo](https://github.com/BuGuangshuo)

</div>
