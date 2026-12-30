<p align="center">
  <a href="https://kalosui.vercel.app"><img src="./public/readme/hero.png" alt="UI for AI agents. React components for agent runs, tool calls, approvals and chat." width="100%"></a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-111111?style=flat-square"></a>
  <a href="https://kalosui.vercel.app/docs/registry"><img alt="shadcn registry" src="https://img.shields.io/badge/shadcn-registry-111111?style=flat-square"></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-111111?style=flat-square">
  <img alt="96 free items" src="https://img.shields.io/badge/free%20items-96-2f6bff?style=flat-square">
  <a href="https://github.com/BuGuangshuo/kalos-ui/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/BuGuangshuo/kalos-ui?style=flat-square&color=111111"></a>
</p>

<p align="center">
  <a href="https://kalosui.vercel.app"><b>Website</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/components"><b>Browse components</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/templates"><b>Templates</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/visuals"><b>Visuals</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/docs/getting-started"><b>Docs</b></a>
  &nbsp;·&nbsp;
  <a href="#install"><b>Install</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/BuGuangshuo/kalos-ui/blob/main/README.zh-CN.md"><b>简体中文</b></a>
</p>

**UI for AI agents.** Kalos UI is a source-first React library for agent runs, tool calls, approvals and chat, alongside UI controls, full-page templates and animated visuals. Install individual items with the CLI or shadcn registry, then make the source your own. It supports Next.js, Vite and React Router, with TypeScript, Tailwind CSS v4 and Base UI.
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
<a href="https://kalosui.vercel.app/templates/dashboard-analytics"><img src="./public/templates/dashboard-analytics-light.webp" alt="Dashboard/Analytics in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-analytics"><b>Dashboard/Analytics</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-usage"><img src="./public/templates/dashboard-usage-light.webp" alt="Dashboard/Usage in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-usage"><b>Dashboard/Usage</b></a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-mix-a"><img src="./public/templates/dashboard-mix-a-light.webp" alt="Dashboard/Mix-A in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-mix-a"><b>Dashboard/Mix-A</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-mix-b"><img src="./public/templates/dashboard-mix-b-light.webp" alt="Dashboard/Mix-B in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-mix-b"><b>Dashboard/Mix-B</b></a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-card"><img src="./public/templates/dashboard-card-light.webp" alt="Dashboard/Card in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-card"><b>Dashboard/Card</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-table"><img src="./public/templates/dashboard-table-light.webp" alt="Dashboard/Table in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-table"><b>Dashboard/Table</b></a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/aichat-start"><img src="./public/templates/aichat-start-light.webp" alt="AIChat/Start in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/aichat-start"><b>AIChat/Start</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/aichat-double-sidebar"><img src="./public/templates/aichat-double-sidebar-light.webp" alt="AIChat/DoubleSidebar in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/aichat-double-sidebar"><b>AIChat/DoubleSidebar</b></a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/agent-thread"><img src="./public/templates/agent-thread-light.webp" alt="Agent/Thread in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/agent-thread"><b>Agent/Thread</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/agent-workflow-builder"><img src="./public/templates/agent-workflow-builder-light.webp" alt="Agent/WorkflowBuilder in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/agent-workflow-builder"><b>Agent/WorkflowBuilder</b></a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/agent-ai-workflow-builder"><img src="./public/templates/agent-ai-workflow-builder-light.webp" alt="Agent/AI-WorkflowBuilder in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/agent-ai-workflow-builder"><b>Agent/AI-WorkflowBuilder</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/agent-agent-run"><img src="./public/templates/agent-agent-run-light.webp" alt="Agent/Agent-Run in light mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/agent-agent-run"><b>Agent/Agent-Run</b></a>
</td>
</tr>
</table>

### Visual previews

Select a GIF to try the interactive demo and view its source.

<table>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/agent-mode"><img src="./public/readme/agent-mode.gif" alt="Agent Mode" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/agent-mode"><b>Agent Mode</b></a><br><sub>See the prompt change as the cursor switches on Agent mode.</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/voice-capture"><img src="./public/readme/voice-capture.gif" alt="Voice Capture" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/voice-capture"><b>Voice Capture</b></a><br><sub>Follow a simulated recording with a live waveform and timer.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/inspect-agent-card"><img src="./public/readme/inspect-agent-card.gif" alt="Inspect Agent Card" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/inspect-agent-card"><b>Inspect Agent Card</b></a><br><sub>Trace the spacing and alignment of agent details, tasks and costs.</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/inspect-composer"><img src="./public/readme/inspect-composer.gif" alt="Inspect Composer" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/inspect-composer"><b>Inspect Composer</b></a><br><sub>Follow the selection from a message to the toolbar and connected apps.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/logo-cluster"><img src="./public/readme/logo-cluster.gif" alt="Logo Cluster" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/logo-cluster"><b>Logo Cluster</b></a><br><sub>Hover over a rotating brand icon to enlarge it.</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/enrichment-orbit"><img src="./public/readme/enrichment-orbit.gif" alt="Enrichment Orbit" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/enrichment-orbit"><b>Enrichment Orbit</b></a><br><sub>Watch three data nodes orbit a logo along two light trails.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/layer-stack"><img src="./public/readme/layer-stack.gif" alt="Layer Stack" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/layer-stack"><b>Layer Stack</b></a><br><sub>Select a list item to highlight its layer in the stack.</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/voice-orb"><img src="./public/readme/voice-orb.gif" alt="Voice Orb" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/voice-orb"><b>Voice Orb</b></a><br><sub>Switch between listening, thinking and speaking to reshape the particles.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/blur-crossfade"><img src="./public/readme/blur-crossfade.gif" alt="Blur Crossfade" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/blur-crossfade"><b>Blur Crossfade</b></a><br><sub>Fade between messages as the panel adjusts to fit each one.</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/text-reveal"><img src="./public/readme/text-reveal.gif" alt="Text Reveal" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/text-reveal"><b>Text Reveal</b></a><br><sub>Bring text into focus one word or character at a time.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/iris-gradient"><img src="./public/readme/iris-gradient.gif" alt="Iris Gradient" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/iris-gradient"><b>Iris Gradient</b></a><br><sub>Layer text over slowly shifting bands of pink and violet.</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/tilt-card"><img src="./public/readme/tilt-card.gif" alt="Tilt Card" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/tilt-card"><b>Tilt Card</b></a><br><sub>Move the pointer to tilt the card and shift its reflection.</sub>
</td>
</tr>
<tr>
<td colspan="2" align="center">
<a href="https://kalosui.vercel.app/visuals/template-reveal"><img src="./public/readme/template-reveal.gif" alt="Template Reveal" width="74%"></a><br>
<a href="https://kalosui.vercel.app/visuals/template-reveal"><b>Template Reveal</b></a><br><sub>Zoom out from the logo to see five screens, from model usage to the task board.</sub>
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
- [Visuals](#visuals)
- [Contributing](#contributing)
- [License](#license)

## Why Kalos UI

- **Built for agent products.** Conversation, thinking, context, decisions and permission requests sit alongside everyday product UI.
- **Source you can change.** Install the React and CSS source into your project and adapt it to your data and product.
- **One registry across frameworks.** Use the same Base UI components with Next.js, Vite or React Router.
- **Real interaction states.** Components include working keyboard behavior, focus handling, validation, loading and disabled states where they apply.
- **A consistent design system.** Shared semantic tokens support light and dark themes, compact controls and responsive layouts.
- **From controls to complete screens.** Install components, blocks, templates and visuals individually.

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

Run from your project root. Use the install names listed in the tables below.

```bash
npx kalosui@latest add button card
npx kalosui@latest add pricing-plans
npx kalosui@latest add permission-request
npx kalosui@latest add dashboard-analytics
npx kalosui@latest add text-reveal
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

| Name | What it does | Install |
| --- | --- | --- |
| [Accordion](https://kalosui.vercel.app/components/kalos-accordion) | Expand and collapse content in a compact layout. | `npx kalosui@latest add accordion` |
| [Alert Dialog](https://kalosui.vercel.app/components/kalos-alert-dialog) | Ask for confirmation before a consequential action. | `npx kalosui@latest add alert-dialog` |
| [Avatar](https://kalosui.vercel.app/components/kalos-avatar-stack) | Show people as photos, initials and grouped avatars. | `npx kalosui@latest add avatar-stack` |
| [Badge](https://kalosui.vercel.app/components/kalos-badge) | Lightweight labels for statuses, counts and categories. | `npx kalosui@latest add badge` |
| [Breadcrumb](https://kalosui.vercel.app/components/kalos-breadcrumb) | Show the current page in a navigable hierarchy. | `npx kalosui@latest add breadcrumb` |
| [Button](https://kalosui.vercel.app/components/kalos-button) | Primary, secondary, outline, danger and loading states. | `npx kalosui@latest add button` |
| [Card](https://kalosui.vercel.app/components/kalos-card) | A surface for content, icons and optional actions. | `npx kalosui@latest add card` |
| [Checkbox](https://kalosui.vercel.app/components/kalos-checkbox) | Select one or more options, including an indeterminate state. | `npx kalosui@latest add checkbox` |
| [Color Picker](https://kalosui.vercel.app/components/kalos-color-picker) | Choose colors with a wheel, sliders or color values. | `npx kalosui@latest add color-picker` |
| [Combobox](https://kalosui.vercel.app/components/kalos-combobox) | Search grouped options, select multiple values or create one. | `npx kalosui@latest add combobox` |
| [Command Menu](https://kalosui.vercel.app/components/kalos-command-menu) | Search grouped actions and run them from the keyboard. | `npx kalosui@latest add command-menu` |
| [Date Picker](https://kalosui.vercel.app/components/kalos-date-picker) | Choose a date with limits and keyboard navigation. | `npx kalosui@latest add date-picker` |
| [Dialog](https://kalosui.vercel.app/components/kalos-dialog) | A modal surface with managed focus and close behavior. | `npx kalosui@latest add dialog` |
| [Drawer](https://kalosui.vercel.app/components/kalos-drawer) | A draggable side panel for forms and focused tasks. | `npx kalosui@latest add drawer` |
| [Dropdown Menu](https://kalosui.vercel.app/components/kalos-dropdown-menu) | Menus for actions, choices, shortcuts and submenus. | `npx kalosui@latest add dropdown-menu` |
| [Dropzone](https://kalosui.vercel.app/components/kalos-dropzone) | Upload multiple files with progress and retry states. | `npx kalosui@latest add dropzone` |
| [Empty State](https://kalosui.vercel.app/components/kalos-empty-state) | Show what to do when a list has no matching items. | `npx kalosui@latest add empty-state` |
| [File Diff](https://kalosui.vercel.app/components/kalos-file-diff) | Review streamed code changes with syntax highlighting and line counts. | `npx kalosui@latest add file-diff` |
| [File Tree](https://kalosui.vercel.app/components/kalos-file-tree) | Browse or edit nested folders and files. | `npx kalosui@latest add file-tree` |
| [Form](https://kalosui.vercel.app/components/kalos-form) | A validated form with text, selection and toggle fields. | `npx kalosui@latest add form` |
| [Hover Card](https://kalosui.vercel.app/components/kalos-hover-card) | Preview a person or file on hover or keyboard focus. | `npx kalosui@latest add hover-card` |
| [Notification](https://kalosui.vercel.app/components/kalos-notification) | Stack dismissible notices with optional actions. | `npx kalosui@latest add notification` |
| [Number Input](https://kalosui.vercel.app/components/kalos-number-input) | A localized number field with step controls and limits. | `npx kalosui@latest add number-input` |
| [OTP Input](https://kalosui.vercel.app/components/kalos-otp-input) | A segmented verification field with paste and resend support. | `npx kalosui@latest add otp-input` |
| [Pagination](https://kalosui.vercel.app/components/kalos-pagination) | Navigate a paginated list with page-size controls. | `npx kalosui@latest add pagination` |
| [Popover](https://kalosui.vercel.app/components/kalos-popover) | A floating surface for compact content and forms. | `npx kalosui@latest add popover` |
| [Progress](https://kalosui.vercel.app/components/kalos-progress) | Show task progress with a labeled value. | `npx kalosui@latest add progress` |
| [Range Picker](https://kalosui.vercel.app/components/kalos-date-range-picker) | Choose a date range with presets and a calendar. | `npx kalosui@latest add date-range-picker` |
| [Segmented](https://kalosui.vercel.app/components/kalos-segmented-control) | Switch between related options with a sliding indicator. | `npx kalosui@latest add segmented-control` |
| [Select](https://kalosui.vercel.app/components/kalos-select) | Choose one option with keyboard navigation and search by typing. | `npx kalosui@latest add select` |
| [Skeleton](https://kalosui.vercel.app/components/kalos-skeleton) | Keep a content layout visible while data loads. | `npx kalosui@latest add skeleton` |
| [Spinner](https://kalosui.vercel.app/components/kalos-spinner) | Show ongoing work with a lightweight loading indicator. | `npx kalosui@latest add spinner` |
| [Stepper Form](https://kalosui.vercel.app/components/kalos-stepper-form) | A multi-step form with validation and review. | `npx kalosui@latest add stepper-form` |
| [Switch](https://kalosui.vercel.app/components/kalos-switch) | A two-state control for settings that apply immediately. | `npx kalosui@latest add switch` |
| [Table](https://kalosui.vercel.app/components/kalos-table) | A spreadsheet-style table with editing, sorting and filters. | `npx kalosui@latest add table` |
| [Text Area](https://kalosui.vercel.app/components/kalos-text-area) | An auto-growing text area with an optional character count. | `npx kalosui@latest add text-area` |
| [Text Input](https://kalosui.vercel.app/components/kalos-input) | A labeled text field with optional hints and validation. | `npx kalosui@latest add input` |
| [Time Picker](https://kalosui.vercel.app/components/kalos-time-picker) | Type or choose a time with 12 or 24-hour formatting. | `npx kalosui@latest add time-picker` |
| [Toast](https://kalosui.vercel.app/components/kalos-toast) | Show a brief status with optional actions and async updates. | `npx kalosui@latest add toast` |
| [Tooltip](https://kalosui.vercel.app/components/kalos-tooltip) | Reveal a short label on hover or keyboard focus. | `npx kalosui@latest add tooltip` |

## Agent UI

React UI for agent answers, thinking, collaboration, context, decisions and permission boundaries. These components can be combined with your runtime and tool integrations.

| Name | What it does | Install |
| --- | --- | --- |
| [Agent Overview](https://kalosui.vercel.app/components/agent-overview) | Monitor tool calls, time, token usage, latency and schedules. | `npx kalosui@latest add agent-overview` |
| [Agent Board](https://kalosui.vercel.app/components/kalos-agent-board) | Trace agent activity across tasks and outputs and review pending requests. | `npx kalosui@latest add agent-board` |
| [Agent Crew](https://kalosui.vercel.app/components/kalos-agent-crew) | Track handoffs across an agent tree, inspect usage and steer individual agents. | `npx kalosui@latest add agent-crew` |
| [Agent Cursor](https://kalosui.vercel.app/components/kalos-agent-cursor) | Follow agents editing documents and tables, review suggestions and reply to comments. | `npx kalosui@latest add agent-cursor` |
| [Agent Plan](https://kalosui.vercel.app/components/kalos-agent-plan) | Edit and reorder steps, track execution and retry from a failed step. | `npx kalosui@latest add agent-plan` |
| [Agent Steering](https://kalosui.vercel.app/components/kalos-agent-steering) | Queue instructions for the next step or interrupt a running agent immediately. | `npx kalosui@latest add agent-steering` |
| [AI Answer](https://kalosui.vercel.app/components/kalos-ai-answer) | Stream an AI answer with citations and reply actions. | `npx kalosui@latest add ai-answer` |
| [Collaboration Stream](https://kalosui.vercel.app/components/kalos-collaboration-stream) | Show agent messages, handoffs, attachments and replies. | `npx kalosui@latest add collaboration-stream` |
| [Context Compaction](https://kalosui.vercel.app/components/kalos-context-compaction) | Track token usage and inspect entries folded into a summary. | `npx kalosui@latest add context-compaction` |
| [Context Map](https://kalosui.vercel.app/components/kalos-context-map) | Inspect token usage and compare context before and after compaction. | `npx kalosui@latest add context-map` |
| [Context Window](https://kalosui.vercel.app/components/kalos-context-window) | Inspect token usage, attached files and conversation history. | `npx kalosui@latest add context-window` |
| [Cost Waterfall](https://kalosui.vercel.app/components/kalos-cost-waterfall) | Trace costs and token usage across model calls, tools and sub-agents. | `npx kalosui@latest add cost-waterfall` |
| [Decision Card](https://kalosui.vercel.app/components/kalos-decision-card) | Present choices for approval, deferral or follow-up. | `npx kalosui@latest add decision-card` |
| [Inline Diff](https://kalosui.vercel.app/components/kalos-inline-diff) | Review suggested edits in place, individually or in bulk, with undo. | `npx kalosui@latest add inline-diff` |
| [Memory Graph](https://kalosui.vercel.app/components/kalos-memory-graph) | Trace memories back to their sources and manage active tools and permissions. | `npx kalosui@latest add memory-graph` |
| [Model Picker Crew](https://kalosui.vercel.app/components/kalos-model-picker-crew) | Compare model ratings, latency and pricing, adjust thinking effort and toggle web search. | `npx kalosui@latest add model-picker-crew` |
| [Permission Request](https://kalosui.vercel.app/components/kalos-permission-request) | Review a proposed action and choose its permission scope. | `npx kalosui@latest add permission-request` |
| [Rate Limit Planner](https://kalosui.vercel.app/components/kalos-rate-limit-planner) | Drag runs to reschedule them and spread out overlapping token usage. | `npx kalosui@latest add rate-limit-planner` |
| [Reasoning Summary](https://kalosui.vercel.app/components/kalos-reasoning-summary) | Inspect step durations, model usage, costs and sources for one answer. | `npx kalosui@latest add reasoning-summary` |
| [Response Stream](https://kalosui.vercel.app/components/kalos-response-stream) | Stream, stop, resume and retry an agent response. | `npx kalosui@latest add response-stream` |
| [Thinking State](https://kalosui.vercel.app/components/kalos-thinking-state) | Show elapsed thinking time, sources and process steps. | `npx kalosui@latest add thinking-state` |
| [Workflow Run Timeline](https://kalosui.vercel.app/components/kalos-workflow-run-timeline) | Track workflow phases, approvals, retries and scheduled runs on a shared time axis. | `npx kalosui@latest add workflow-run-timeline` |

## Blocks

Combine charts, pricing plans, task boards and other ready-to-use sections in a page.

| Name | What it does | Install |
| --- | --- | --- |
| [Before After Slider](https://kalosui.vercel.app/components/before-after-slider) | Drag the divider or use arrow keys to compare two images. | `npx kalosui@latest add before-after-slider` |
| [Breakdown Chart](https://kalosui.vercel.app/components/kalos-breakdown-chart) | Compare grouped values in a stacked chart and table. | `npx kalosui@latest add breakdown-chart` |
| [Invoice & Credit Note](https://kalosui.vercel.app/components/invoice-credit) | Review invoices and credit notes, edit credits and issue them. | `npx kalosui@latest add invoice-credit` |
| [Logo Marquee](https://kalosui.vercel.app/components/logo-marquee) | A pair of logo rows that loop in opposite directions. | `npx kalosui@latest add logo-marquee` |
| [Pricing Plans](https://kalosui.vercel.app/components/pricing-plans) | Compare plans, billing cycles, limits and included features. | `npx kalosui@latest add pricing-plans` |
| [Shader Background](https://kalosui.vercel.app/components/shader-background) | Choose from 21 WebGL backgrounds and adjust their colors and animation. | `npx kalosui@latest add shader-background` |
| [Task Board](https://kalosui.vercel.app/components/task-board) | Search, filter, reorder and move tasks across status columns. | `npx kalosui@latest add task-board` |
| [Testimonial Wall](https://kalosui.vercel.app/components/testimonial-wall) | Browse customer quotes in independently scrolling columns. | `npx kalosui@latest add testimonial-wall` |
| [Usage Meter](https://kalosui.vercel.app/components/kalos-usage-meter) | Track usage, category mix and plan limits over time. | `npx kalosui@latest add usage-meter` |

## Templates

Templates provide full-page React UI. Each installs independently and can be edited after installation.

| Name | What it does | Install |
| --- | --- | --- |
| [Dashboard/Analytics](https://kalosui.vercel.app/templates/dashboard-analytics) | Analytics dashboard with charts, metrics and navigation | `npx kalosui@latest add dashboard-analytics` |
| [Dashboard/Usage](https://kalosui.vercel.app/templates/dashboard-usage) | Compare token forecasts and agent rankings, then track workflow progress on a timeline. | `npx kalosui@latest add dashboard-usage` |
| [Dashboard/Mix-A](https://kalosui.vercel.app/templates/dashboard-mix-a) | Compare model runs, tokens, cost and success rates with linked charts and table rows | `npx kalosui@latest add dashboard-mix-a` |
| [Dashboard/Mix-B](https://kalosui.vercel.app/templates/dashboard-mix-b) | Compare prompt versions, review changes and replay a test suite | `npx kalosui@latest add dashboard-mix-b` |
| [Dashboard/MailInbox](https://kalosui.vercel.app/templates/dashboard-mail-inbox) | Filter by channel or teammate, assign messages and draft replies | `npx kalosui@latest add dashboard-mail-inbox` |
| [Dashboard/TaskBoard](https://kalosui.vercel.app/templates/dashboard-task-board) | Drag tasks between priority columns, switch views and track subtasks | `npx kalosui@latest add dashboard-task-board` |
| [Dashboard/Database](https://kalosui.vercel.app/templates/dashboard-database) | Filter account signals, compare fit scores and review company profiles | `npx kalosui@latest add dashboard-database` |
| [Dashboard/Card](https://kalosui.vercel.app/templates/dashboard-card) | Agent roster, recent tasks and run controls | `npx kalosui@latest add dashboard-card` |
| [Dashboard/Table](https://kalosui.vercel.app/templates/dashboard-table) | Editable CRM tables, multi-cell selection and undo | `npx kalosui@latest add dashboard-table` |
| [AIChat/Start](https://kalosui.vercel.app/templates/aichat-start) | Assistant home with suggested prompts and chat entry | `npx kalosui@latest add aichat-start` |
| [Agent/AssistantOverview](https://kalosui.vercel.app/templates/agent-assistant-overview) | Start a chat, review activity and usage, and open generated files | `npx kalosui@latest add agent-assistant-overview` |
| [Agent/PromptExplorer](https://kalosui.vercel.app/templates/agent-prompt-explorer) | Explore prompts and compare search trends and brand mentions in bulk | `npx kalosui@latest add agent-prompt-explorer` |
| [AIChat/DoubleSidebar](https://kalosui.vercel.app/templates/aichat-double-sidebar) | AI conversation with a two-sidebar workspace | `npx kalosui@latest add aichat-double-sidebar` |
| [Agent/Thread](https://kalosui.vercel.app/templates/agent-thread) | Agent conversation with task progress and decisions | `npx kalosui@latest add agent-thread` |
| [Agent/WorkflowBuilder](https://kalosui.vercel.app/templates/agent-workflow-builder) | Workflow canvas with editable nodes, branches and test runs | `npx kalosui@latest add agent-workflow-builder` |
| [Agent/AI-WorkflowBuilder](https://kalosui.vercel.app/templates/agent-ai-workflow-builder) | Build and test a workflow in chat, inspect step data and approve a simulated write | `npx kalosui@latest add agent-ai-workflow-builder` |
| [Agent/Agent-Run](https://kalosui.vercel.app/templates/agent-agent-run) | Track a team of agents and resolve retries and approvals in chat or on the canvas | `npx kalosui@latest add agent-agent-run` |

## Visuals

Explore [9 animated illustrations and 4 motion effects](https://kalosui.vercel.app/visuals).

### Illustrations

| Name | What it does | Install |
| --- | --- | --- |
| [Agent Mode](https://kalosui.vercel.app/visuals/agent-mode) | Animate a cursor activating agent mode and changing the input prompt. | `npx kalosui@latest add agent-mode` |
| [Enrichment Orbit](https://kalosui.vercel.app/visuals/enrichment-orbit) | Show three data icons orbiting a central logo with two counter-rotating trails. | `npx kalosui@latest add enrichment-orbit` |
| [Inspect Agent Card](https://kalosui.vercel.app/visuals/inspect-agent-card) | Highlight agent details, tasks and costs with animated measurements and alignment guides. | `npx kalosui@latest add inspect-agent-card` |
| [Inspect Composer](https://kalosui.vercel.app/visuals/inspect-composer) | Move a selection frame between a message, the toolbar and connected apps. | `npx kalosui@latest add inspect-composer` |
| [Layer Stack](https://kalosui.vercel.app/visuals/layer-stack) | Keep a list in sync with an isometric stack and select a layer to pause playback. | `npx kalosui@latest add layer-stack` |
| [Logo Cluster](https://kalosui.vercel.app/visuals/logo-cluster) | Animate seven logos around a center mark and enlarge each one on hover. | `npx kalosui@latest add logo-cluster` |
| [Template Reveal](https://kalosui.vercel.app/visuals/template-reveal) | Zoom out from a logo and cycle through five application views. | `npx kalosui@latest add template-reveal` |
| [Voice Capture](https://kalosui.vercel.app/visuals/voice-capture) | Simulate dictation with a waveform and timer without accessing the microphone. | `npx kalosui@latest add voice-capture` |
| [Voice Orb](https://kalosui.vercel.app/visuals/voice-orb) | Switch a particle sphere between idle, listening, thinking and speaking states. | `npx kalosui@latest add voice-orb` |

### Motion

| Name | What it does | Install |
| --- | --- | --- |
| [Blur Crossfade](https://kalosui.vercel.app/visuals/blur-crossfade) | Crossfade content with blur while the container resizes to fit. | `npx kalosui@latest add blur-crossfade` |
| [Iris Gradient](https://kalosui.vercel.app/visuals/iris-gradient) | Loop purple and pink light bands behind content with a soft fade at the top. | `npx kalosui@latest add iris-gradient` |
| [Text Reveal](https://kalosui.vercel.app/visuals/text-reveal) | Reveal text word by word or character by character as it enters the viewport. | `npx kalosui@latest add text-reveal` |
| [Tilt Card](https://kalosui.vercel.app/visuals/tilt-card) | Tilt a card and move its highlight with the pointer, then spring back on exit. | `npx kalosui@latest add tilt-card` |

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
