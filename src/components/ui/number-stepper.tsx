// From AIIMS-RPC-AI/careui (not yet in ohcnetwork/careui).
// An integer or decimal number with − and + buttons, built on Base UI's NumberField. Arrow keys and the buttons step by `step` and stop at min/max; a typed value outside the range is kept and flagged, never changed. Decimals are limited by `decimals` (0 = integer).
import { NumberField } from "@base-ui/react/number-field";
import { MinusIcon, PlusIcon } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { InputGroup } from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

type NumberStepperProps = {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  /** Most digits after the decimal point; 0 (default) makes it an integer stepper. */
  decimals?: number;
  /** Amount each press or arrow key moves. Default: 1 for integers, otherwise 1 in the last decimal place. */
  step?: number;
  /** Buttons and arrow keys stop here; a typed value outside is flagged (aria-invalid) but kept. */
  min?: number;
  max?: number;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  className?: string;
  id?: string;
  "aria-label"?: string;
};

function NumberStepper({
  value,
  defaultValue,
  onValueChange,
  decimals = 0,
  step = decimals > 0 ? 10 ** -decimals : 1,
  min,
  max,
  placeholder,
  disabled,
  readOnly,
  required,
  name,
  className,
  id,
  "aria-label": ariaLabel,
}: NumberStepperProps) {
  const { t } = useTranslation();
  const [shown, setShown] = React.useState(value ?? defaultValue ?? null);
  const current = value !== undefined ? value : shown;
  const outOfRange =
    current !== null &&
    ((min !== undefined && current < min) ||
      (max !== undefined && current > max));

  return (
    <NumberField.Root
      id={id}
      name={name}
      value={value}
      defaultValue={defaultValue ?? undefined}
      onValueChange={(next) => {
        setShown(next);
        onValueChange?.(next);
      }}
      min={min}
      max={max}
      step={step}
      allowOutOfRange
      format={{ maximumFractionDigits: decimals, useGrouping: false }}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      data-slot="number-stepper"
      className={cn("w-full", className)}
    >
      <NumberField.Group render={<InputGroup />} className="px-1">
        <NumberField.Decrement
          render={<Button type="button" variant="ghost" size="icon-sm" />}
          aria-label={t("vg_number_decrease")}
        >
          <MinusIcon />
        </NumberField.Decrement>
        <NumberField.Input
          data-slot="input-group-control"
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-invalid={outOfRange || undefined}
          className="h-full w-0 min-w-[4ch] flex-1 border-0 bg-transparent p-0 text-center tabular-nums shadow-none outline-none focus:ring-0 disabled:cursor-not-allowed"
        />
        <NumberField.Increment
          render={<Button type="button" variant="ghost" size="icon-sm" />}
          aria-label={t("vg_number_increase")}
        >
          <PlusIcon />
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  );
}

export { NumberStepper };
export type { NumberStepperProps };
