"use client";
import "./checkbox.css";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { cn } from "cn";
import * as React from "react";

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "kalos-chk-box peer relative flex size-4 shrink-0 items-center justify-center rounded-[5px] border-0 outline-none group-has-disabled/field:opacity-50 after:absolute after:-inset-3 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <svg
        className="kalos-chk-mark pointer-events-none absolute inset-0"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        aria-hidden="true"
      >
        <path
          className="kalos-chk-tick"
          d="M4 8.5 6.75 11.25 12 5"
          pathLength={1}
        />
        <path className="kalos-chk-dash" d="M4.5 8h7" pathLength={1} />
      </svg>
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="hidden">
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
