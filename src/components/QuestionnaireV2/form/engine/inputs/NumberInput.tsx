import { Input } from "@/components/ui/input";
import { NumberStepper } from "@/components/ui/number-stepper";
import { Vas } from "@/components/ui/vas";

import { RendererInputProps } from "@/components/QuestionnaireV2/form/engine/questionTypeRegistry";
import { useQuestionResponse } from "@/components/QuestionnaireV2/form/engine/store";

import { coerceNumberValue } from "./numericEntry";
import { QuestionInputGroup } from "./QuestionInputGroup";
import { replaceEntryAt } from "./withEntryAt";

export function NumberInput({
  question,
  disabled,
  inputId,
  labelId,
  errorId,
  valueIndex,
}: RendererInputProps) {
  const [response, updateResponse] = useQuestionResponse(question.id);
  // Discriminant check instead of a cast — a mismatched stored value renders
  // empty instead of leaking a wrong-typed value into the input.
  const entry = response?.values[valueIndex ?? 0];
  const value = entry?.type === "number" ? entry.value : undefined;

  const integer = question.type === "integer";
  const commit = (next: number | undefined) =>
    updateResponse({
      values: replaceEntryAt(
        response?.values,
        valueIndex,
        { type: "number", value: next },
        next === undefined,
      ),
    });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    commit(coerceNumberValue(e.target.value, e.target.valueAsNumber, integer));

  const hint = question.styling_metadata;
  const numeric = value === undefined || value === "" ? null : Number(value);
  if (hint?.vg_control === "vg_stepper") {
    return (
      <QuestionInputGroup
        labelId={labelId}
        required={question.required}
        errorId={errorId}
      >
        <NumberStepper
          id={inputId}
          value={numeric}
          onValueChange={(next) =>
            commit(
              next === null ? undefined : integer ? Math.trunc(next) : next,
            )
          }
          decimals={integer ? 0 : (hint.vg_decimals ?? 2)}
          step={hint.vg_step}
          min={hint.vg_min}
          max={hint.vg_max}
          disabled={disabled}
          required={question.required}
        />
      </QuestionInputGroup>
    );
  }
  if (hint?.vg_control === "vg_vas") {
    // No id: Base UI would put it on the slider's root div, not the thumb,
    // so the error scroll would focus nothing; it falls back to the block.
    return (
      <QuestionInputGroup
        labelId={labelId}
        required={question.required}
        errorId={errorId}
      >
        <Vas
          aria-labelledby={labelId}
          value={numeric}
          onValueChange={(next) => commit(next ?? undefined)}
          min={hint.vg_min ?? 0}
          max={hint.vg_max ?? 100}
          step={hint.vg_step ?? (integer ? 1 : 0.1)}
          anchors={{ min: hint.vg_anchor_min, max: hint.vg_anchor_max }}
          disabled={disabled}
        />
      </QuestionInputGroup>
    );
  }

  return (
    <Input
      id={inputId}
      type="number"
      aria-required={question.required || undefined}
      aria-describedby={errorId}
      aria-invalid={!!errorId || undefined}
      inputMode={question.type === "decimal" ? "decimal" : "numeric"}
      pattern="[0-9]*[.]?[0-9]*"
      // Keep a numeric value so React preserves equivalent in-progress text
      // such as "0.0" instead of replacing it with "0" between keystrokes.
      value={value ?? ""}
      step={question.type === "integer" ? 1 : "any"}
      disabled={disabled}
      onChange={handleChange}
    />
  );
}
