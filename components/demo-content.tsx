"use client";

import { EmptyStateDemo } from "@/components/demos/empty-state";
import { BreadcrumbDemo } from "@/components/demos/breadcrumb";
import { PaginationDemo } from "@/components/demos/pagination";
import { DatePickerDemo } from "@/components/demos/date-picker";
import { DateRangePickerDemo } from "@/components/demos/date-range-picker";
import { TimePickerDemo } from "@/components/demos/time-picker";
import { SkeletonDemo } from "@/components/demos/skeleton";
import { SpinnerDemo } from "@/components/demos/spinner";
import { TooltipDemo } from "@/components/demos/tooltip";
import { DropdownMenuDemo } from "@/components/demos/dropdown-menu";
import { TableDemo } from "@/components/demos/table";
import { StepperFormDemo } from "@/components/demos/stepper-form";
import { FormDemo } from "@/components/demos/form";
import { ButtonDemo } from "@/components/demos/button";
import { CommandMenuDemo } from "@/components/demos/command-menu";
import { HoverCardActivityDemo } from "@/components/demos/hover-card";
import { PopoverDemo } from "@/components/demos/popover";
import { NumberInputDemo } from "@/components/demos/number-input";
import { OtpInputDemo } from "@/components/demos/otp-input";
import { AIAnswerDemo } from "@/components/demos/ai-answer";
import { ResponseStreamDemo } from "@/components/demos/response-stream";
import { ThinkingStateDemo } from "@/components/demos/thinking-state";
import { WorkflowRunTimelineDemo } from "@/components/demos/workflow-run-timeline";
import { ContextMapDemo } from "@/components/demos/context-map";
import { MemoryGraphDemo } from "@/components/demos/memory-graph";
import { InlineDiffDemo } from "@/components/demos/inline-diff";
import { ReasoningSummaryDemo } from "@/components/demos/reasoning-summary";
import { CostWaterfallDemo } from "@/components/demos/cost-waterfall";
import { RateLimitPlannerDemo } from "@/components/demos/rate-limit-planner";
import { AgentSteeringDemo } from "@/components/demos/agent-steering";
import { ModelPickerCrewDemo } from "@/components/demos/model-picker-crew";
import { AgentCrewDemo } from "@/components/demos/agent-crew";
import { AgentBoardDemo } from "@/components/demos/agent-board";
import { AgentPlanDemo } from "@/components/demos/agent-plan";
import { AgentCursorDemo } from "@/components/demos/agent-cursor";
import { CollaborationStreamDemo } from "@/components/demos/collaboration-stream";
import { BreakdownChartDemo } from "@/components/demos/breakdown-chart";
import { UsageMeterDemo } from "@/components/demos/usage-meter";
import { ContextCompactionDemo } from "@/components/demos/context-compaction";
import { ContextWindowDemo } from "@/components/demos/context-window";
import { DecisionCardDemo } from "@/components/demos/decision-card";
import { PermissionRequestDemo } from "@/components/demos/permission-request";
import { ComboboxDemo } from "@/components/demos/combobox";
import { TextAreaDemo } from "@/components/demos/text-area";
import { ColorPickerDemo } from "@/components/demos/color-picker";
import { DropzoneDemo } from "@/components/demos/dropzone";
import { InputDemo } from "@/components/demos/input";
import { CardDemo } from "@/components/demos/card";
import { BadgeDemo } from "@/components/demos/badge";
import { SwitchDemo } from "@/components/demos/switch";
import { CheckboxDemo } from "@/components/demos/checkbox";
import { FileDiffDemo } from "@/components/demos/file-diff";
import { SegmentedControlDemo } from "@/components/demos/segmented-control";
import { AccordionDemo } from "@/components/demos/accordion";
import { AlertDialogDemo } from "@/components/demos/alert-dialog";
import { DrawerDemo } from "@/components/demos/drawer";
import { ToastDemo } from "@/components/demos/toast";
import { NotificationDemo } from "@/components/demos/notification";
import { DialogDemo } from "@/components/demos/dialog";
import { SelectDemo } from "@/components/demos/select";
import { ProgressDemo } from "@/components/demos/progress";
import { AvatarDemo } from "@/components/demos/avatar-stack";
import { FileTreeDemo } from "@/components/demos/file-tree";
import type { NumberInputExampleVariant } from "@/lib/number-input-examples";
import type { SegmentedExampleVariant } from "@/lib/segmented-control-examples";
import type { TableExampleVariant } from "@/lib/table-examples";
import type { PopoverExampleVariant } from "@/lib/component-examples";
import type { DropdownExampleVariant } from "@/lib/dropdown-menu-examples";

export function DemoContent({
  slug,
  compact = false,
  popoverVariant,
  tableVariant,
  segmentedVariant,
  numberVariant,
  dropdownVariant,
}: {
  slug: string;
  compact?: boolean;
  popoverVariant?: PopoverExampleVariant;
  tableVariant?: TableExampleVariant;
  segmentedVariant?: SegmentedExampleVariant;
  numberVariant?: NumberInputExampleVariant;
  dropdownVariant?: DropdownExampleVariant;
}) {
  switch (slug) {
    case "kalos-empty-state":
      return <EmptyStateDemo />;
    case "kalos-breadcrumb":
      return <BreadcrumbDemo />;
    case "kalos-pagination":
      return <PaginationDemo compact={compact} />;
    case "kalos-date-picker":
      return <DatePickerDemo />;
    case "kalos-date-range-picker":
      return <DateRangePickerDemo compact={compact} />;
    case "kalos-time-picker":
      return <TimePickerDemo />;
    case "kalos-skeleton":
      return <SkeletonDemo />;
    case "kalos-spinner":
      return <SpinnerDemo />;
    case "kalos-tooltip":
      return <TooltipDemo compact={compact} />;
    case "kalos-dropdown-menu":
      return <DropdownMenuDemo compact={compact} variant={dropdownVariant} />;
    case "kalos-table":
      return <TableDemo compact={compact} variant={tableVariant} />;
    case "kalos-stepper-form":
      return <StepperFormDemo />;
    case "kalos-form":
      return <FormDemo />;
    case "kalos-button":
      return <ButtonDemo />;
    case "kalos-command-menu":
      return <CommandMenuDemo compact={compact} />;
    case "kalos-hover-card":
      return <HoverCardActivityDemo compact={compact} />;
    case "kalos-popover":
      return <PopoverDemo compact={compact} variant={popoverVariant} />;
    case "kalos-number-input":
      return <NumberInputDemo compact={compact} variant={numberVariant} />;
    case "kalos-otp-input":
      return <OtpInputDemo compact={compact} />;
    case "kalos-ai-answer":
      return <AIAnswerDemo compact={compact} />;
    case "kalos-response-stream":
      return <ResponseStreamDemo compact={compact} />;
    case "kalos-thinking-state":
      return <ThinkingStateDemo compact={compact} />;
    case "kalos-workflow-run-timeline":
      return <WorkflowRunTimelineDemo />;
    case "kalos-context-map":
      return <ContextMapDemo />;
    case "kalos-memory-graph":
      return <MemoryGraphDemo />;
    case "kalos-inline-diff":
      return <InlineDiffDemo />;
    case "kalos-reasoning-summary":
      return <ReasoningSummaryDemo />;
    case "kalos-cost-waterfall":
      return <CostWaterfallDemo />;
    case "kalos-rate-limit-planner":
      return <RateLimitPlannerDemo />;
    case "kalos-agent-steering":
      return <AgentSteeringDemo />;
    case "kalos-model-picker-crew":
      return <ModelPickerCrewDemo />;
    case "kalos-agent-crew":
      return <AgentCrewDemo />;
    case "kalos-agent-board":
      return <AgentBoardDemo />;
    case "kalos-agent-plan":
      return <AgentPlanDemo />;
    case "kalos-agent-cursor":
      return <AgentCursorDemo compact={compact} />;
    case "kalos-collaboration-stream":
      return <CollaborationStreamDemo compact={compact} />;
    case "kalos-breakdown-chart":
      return <BreakdownChartDemo />;
    case "kalos-usage-meter":
      return <UsageMeterDemo />;
    case "kalos-context-compaction":
      return <ContextCompactionDemo />;
    case "kalos-context-window":
      return <ContextWindowDemo />;
    case "kalos-decision-card":
      return <DecisionCardDemo compact={compact} />;
    case "kalos-permission-request":
      return <PermissionRequestDemo compact={compact} />;
    case "kalos-combobox":
      return <ComboboxDemo initialOpen={false} />;
    case "kalos-text-area":
      return <TextAreaDemo compact={compact} />;
    case "kalos-color-picker":
      return <ColorPickerDemo compact={compact} />;
    case "kalos-dropzone":
      return <DropzoneDemo compact={compact} />;
    case "kalos-input":
      return <InputDemo compact={compact} />;
    case "kalos-card":
      return <CardDemo />;
    case "kalos-badge":
      return <BadgeDemo />;
    case "kalos-switch":
      return <SwitchDemo />;
    case "kalos-checkbox":
      return <CheckboxDemo />;
    case "kalos-file-diff":
      return <FileDiffDemo />;
    case "kalos-segmented-control":
      return <SegmentedControlDemo variant={segmentedVariant} />;
    case "kalos-accordion":
      return <AccordionDemo compact={compact} />;
    case "kalos-alert-dialog":
      return <AlertDialogDemo />;
    case "kalos-drawer":
      return <DrawerDemo />;
    case "kalos-toast":
      return <ToastDemo />;
    case "kalos-notification":
      return <NotificationDemo compact={compact} />;
    case "kalos-dialog":
      return <DialogDemo />;
    case "kalos-select":
      return <SelectDemo compact={compact} />;
    case "kalos-progress":
      return <ProgressDemo />;
    case "kalos-avatar-stack":
      return <AvatarDemo compact={compact} />;
    case "kalos-file-tree":
      return <FileTreeDemo />;
    default:
      return null;
  }
}
