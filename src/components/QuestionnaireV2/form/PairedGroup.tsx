import { useId } from "react";
import { useTranslation } from "react-i18next";

import { PairedJointInput } from "@/components/ui/paired-joint-input";

import { cn } from "@/lib/utils";

import {
  useQuestionErrors,
  useQuestionResponse,
} from "@/components/QuestionnaireV2/form/engine/store";

import type { Question } from "@/types/questionnaire/question";

import { replaceEntryAt } from "@/components/QuestionnaireV2/form/engine/inputs/withEntryAt";
import { useResponseScope } from "@/components/QuestionnaireV2/form/engine/responseScope";

/** A group of two integer questions marked `vg_control: "vg_paired"`.
 *  Children with their own logic (enable_when, read_only, formula) keep the
 *  stock layout, which honours it. */
export function isPairedGroup(question: Question) {
  const kids = question.questions ?? [];
  return (
    question.type === "group" &&
    !question.repeats &&
    question.styling_metadata?.vg_control === "vg_paired" &&
    kids.length === 2 &&
    kids.every(
      (q) =>
        q.type === "integer" &&
        !q.enable_when?.length &&
        !q.read_only &&
        !q.formula,
    )
  );
}

function useNumberAnswer(question: Question) {
  const [response, updateResponse] = useQuestionResponse(question.id);
  const entry = response?.values[0];
  const value =
    entry?.type === "number" && entry.value !== undefined && entry.value !== ""
      ? Number(entry.value)
      : null;
  const set = (next: number | null) =>
    updateResponse({
      values: replaceEntryAt(
        response?.values,
        undefined,
        { type: "number", value: next ?? undefined },
        next === null,
      ),
    });
  return [value, set] as const;
}

/**
 * Two integer answers typed as one reading ("120 / 80"); each child question
 * keeps its own answer, so the saved response is stock CARE.
 */
export function PairedGroup({
  question,
  depth,
  disabled,
}: {
  question: Question;
  depth: number;
  disabled: boolean;
}) {
  const { t } = useTranslation();
  const [first, second] = question.questions as [Question, Question];
  const [a, setA] = useNumberAnswer(first);
  const [b, setB] = useNumberAnswer(second);
  // Each error names its part ("Systolic: required").
  const errors = [
    ...useQuestionErrors(first.id).map((e) => ({ part: first.text, e })),
    ...useQuestionErrors(second.id).map((e) => ({ part: second.text, e })),
  ];
  const path = useResponseScope();
  const suffix = path.length
    ? `-row-${path.map((entry) => entry.rowIndex).join("-")}`
    : "";
  // The ids and anchors the submit error-scroll looks for, per child.
  const ids = [first, second].map((q) => `question-input-${q.id}${suffix}`);
  const pathAttr = JSON.stringify(path);
  const errorId = useId();
  const unit = first.unit?.code;

  return (
    <div
      data-question-id={question.id}
      className={cn(
        "space-y-1.5",
        depth <= 1 && "rounded-lg border border-gray-200 bg-white p-3.5",
      )}
    >
      <div className="flex items-start gap-2">
        <span
          aria-hidden
          className="mt-1 h-3.5 w-0.5 shrink-0 rounded-full bg-primary-600"
        />
        <label htmlFor={ids[0]} className="text-sm font-medium text-gray-800">
          {question.text}
        </label>
        {(first.required || second.required) && (
          <span aria-hidden className="text-red-500">
            *
          </span>
        )}
        {unit && <span className="text-sm text-gray-500">({unit})</span>}
      </div>
      {question.description && (
        <p className="pl-2.5 text-xs text-gray-500">{question.description}</p>
      )}
      <div data-question-id={first.id} data-response-path={pathAttr}>
        <div data-question-id={second.id} data-response-path={pathAttr}>
          <PairedJointInput
            aria-label={question.text}
            aria-describedby={errors.length > 0 ? errorId : undefined}
            parts={[
              { label: first.text, id: ids[0] },
              { label: second.text, id: ids[1] },
            ]}
            value={{ first: a, second: b }}
            onValueChange={(next) => {
              if (next.first !== a) setA(next.first);
              if (next.second !== b) setB(next.second);
            }}
            disabled={disabled}
          />
        </div>
      </div>
      {errors.length > 0 && (
        <div id={errorId} className="space-y-1">
          {errors.map(({ part, e: error }, i) => (
            <p
              key={i}
              role="alert"
              className="text-sm text-red-600 break-words"
            >
              {t("vg_paired_part_error", {
                part,
                error: error.msg ?? error.error,
              })}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
