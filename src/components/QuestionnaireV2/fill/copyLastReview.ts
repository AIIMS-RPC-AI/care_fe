import { flattenQuestions } from "@/components/QuestionnaireV2/shared/questionTree";
import type { StoredAnswer } from "@/components/QuestionnaireV2/shared/storedAnswers";

import type {
  QuestionnaireResponse,
  ResponseValue,
} from "@/types/questionnaire/form";
import type { Question } from "@/types/questionnaire/question";

/**
 * The review step of Copy Last: one row per question that would be filled,
 * so the clinician confirms each copied-forward value before it lands.
 */

export interface CopyReviewRow {
  questionId: string;
  label: string;
  /** The previous answer; rendered by the dialog, which owns the i18n. */
  values: ResponseValue[];
  /** Rows of a repeating group, which the dialog counts instead of lists. */
  groupRows?: number;
  note?: string;
  /** Measured (observation) and calculated (formula) answers start unticked:
   *  a vital must be taken today, and a formula recomputes anyway. */
  defaultSelected: boolean;
  /** When the previous answer was recorded: its own `taken_at`, else the
   *  response's creation time. */
  recordedAt: string | null;
}

/** Rows for the copied responses that carry an answer, in form order.
 *  Questions Copy Last only clears (last form left them blank) get no row:
 *  they hold no value to confirm. */
export function buildReviewRows(
  questions: Question[],
  copied: Record<string, QuestionnaireResponse>,
  stored: readonly StoredAnswer[],
  responseCreatedAt: string | null,
): CopyReviewRow[] {
  const takenAt = new Map(
    stored.map((answer) => [answer.question_id, answer.taken_at]),
  );
  return flattenQuestions(questions).flatMap(({ question }) => {
    const response = copied[question.id];
    const values = response?.values.filter(
      (entry) => entry.value !== undefined || entry.coding,
    );
    const groupRows = response?.sub_results?.length;
    if (!response || (!values.length && !groupRows && !response.note)) {
      return [];
    }
    return [
      {
        questionId: question.id,
        label: question.text,
        values,
        ...(groupRows && { groupRows }),
        note: response.note,
        defaultSelected: !question.is_observation && !question.formula,
        recordedAt: takenAt.get(question.id) ?? responseCreatedAt,
      },
    ];
  });
}

/** The copied responses the clinician left ticked. Unticked questions are
 *  dropped whole, so the live answer stays. */
export function selectCopiedResponses(
  copied: Record<string, QuestionnaireResponse>,
  selectedIds: ReadonlySet<string>,
): Record<string, QuestionnaireResponse> {
  return Object.fromEntries(
    Object.entries(copied).filter(([id]) => selectedIds.has(id)),
  );
}
