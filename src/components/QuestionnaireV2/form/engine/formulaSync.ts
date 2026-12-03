import {
  evaluateFormula,
  parseFormula,
} from "@/components/QuestionnaireV2/shared/formula";

import type { QuestionnaireResponse } from "@/types/questionnaire/form";
import type { Question } from "@/types/questionnaire/question";

/** The number a response contributes to a formula: the value of a numeric
 *  answer, or the numeric value of the selected choice option. Anything
 *  else (empty, non-numeric option value) is unanswered. */
export function numericAnswer(
  response: QuestionnaireResponse | undefined,
): number | undefined {
  const raw = response?.values?.[0]?.value;
  if (raw === undefined || raw === null || raw === "") return undefined;
  if (typeof raw !== "number" && typeof raw !== "string") return undefined;
  const n =
    typeof raw === "number" ? raw : raw.trim() === "" ? NaN : Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Recomputes every `formula` question from the current answers and returns
 * the same `responses` object when nothing changed. Calculated questions can
 * feed each other, so it re-runs until stable (bounded, which also stops
 * circular formulas). Questions inside repeating groups are not recomputed:
 * their answers live per row and references resolve against root answers.
 * A malformed formula leaves its question empty.
 */
export function applyFormulas(
  questions: Question[],
  responses: Record<string, QuestionnaireResponse>,
): Record<string, QuestionnaireResponse> {
  const calculated: {
    question: Question;
    formula: ReturnType<typeof parseFormula>;
  }[] = [];
  const idByLink = new Map<string, string>();
  const walk = (list: Question[]) => {
    for (const q of list) {
      idByLink.set(q.link_id, q.id);
      if (q.formula && (q.type === "integer" || q.type === "decimal")) {
        try {
          calculated.push({ question: q, formula: parseFormula(q.formula) });
        } catch {
          // Invalid formula: surfaced in the studio; nothing to compute here.
        }
      }
      if (q.type === "group" && q.repeats) continue;
      walk(q.questions ?? []);
    }
  };
  walk(questions);
  if (calculated.length === 0) return responses;

  let current = responses;
  for (let pass = 0; pass <= calculated.length; pass++) {
    let changed = false;
    for (const { question, formula } of calculated) {
      const existing = current[question.id];
      if (!existing) continue;
      let result = evaluateFormula(formula, (linkId) =>
        numericAnswer(current[idByLink.get(linkId) ?? ""]),
      );
      if (result !== undefined) {
        result =
          question.type === "integer"
            ? Math.trunc(result)
            : Number(result.toFixed(6));
      }
      if (numericAnswer(existing) === result) continue;
      current = {
        ...current,
        [question.id]: {
          ...existing,
          values:
            result === undefined ? [] : [{ type: "number", value: result }],
        },
      };
      changed = true;
    }
    if (!changed) break;
  }
  return current;
}
