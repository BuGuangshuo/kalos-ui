"use client";
import { Field } from "@/components/ui/field";
import { KalosFieldMessage } from "@/components/ui/kalos-field-message";
import { controlStyles } from "@/components/ui/kalos-styles";
import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";

export function KalosCheckbox({
  label,
  description,
  error,
  id,
  indeterminate,
  variant = "plain",
  checked,
  defaultChecked,
  ...props
}: React.ComponentProps<typeof Checkbox> & {
  label: string;
  description?: string;
  error?: string;
  indeterminate?: boolean;
  variant?: "plain" | "card";
}) {
  const autoId = React.useId();
  const fieldId = id || autoId;
  const descriptionId = `${fieldId}-description`;

  const [internalChecked, setInternalChecked] = React.useState(defaultChecked || false);
  const isChecked = checked !== undefined ? checked : internalChecked;

  return (
    <Field
      data-invalid={!!error}
      className={variant === "card" ? "kalos-chk-card-field" : "gap-1.5"}
    >
      <div
        className={
          variant === "card"
            ? "kalos-chk-card-row"
            : "flex items-start gap-3"
        }
        data-checked={variant === "card" && isChecked ? true : undefined}
      >
        <span className="flex h-5 flex-none items-center">
          <Checkbox
            className={controlStyles.checkbox}
            {...props}
            checked={checked}
            defaultChecked={defaultChecked}
            id={fieldId}
            indeterminate={indeterminate}
            aria-invalid={!!error}
            aria-describedby={error || description ? descriptionId : undefined}
            onCheckedChange={(newChecked, eventDetails) => {
              if (checked === undefined) {
                setInternalChecked(newChecked);
              }
              props.onCheckedChange?.(newChecked, eventDetails);
            }}
          />
        </span>
        <label
          htmlFor={fieldId}
          className={`flex cursor-pointer flex-col ${variant === "card" ? "kalos-chk-card-label" : `gap-1 ${controlStyles.label}`}`}
        >
          <span className={variant === "card" ? "font-medium" : ""}>{label}</span>
          {description && !error ? (
            <span
              id={descriptionId}
              className="text-xs font-normal text-muted-foreground"
              style={{ lineHeight: "17px" }}
            >
              {description}
            </span>
          ) : null}
        </label>
      </div>
      <KalosFieldMessage id={descriptionId} error={error} />
    </Field>
  );
}
