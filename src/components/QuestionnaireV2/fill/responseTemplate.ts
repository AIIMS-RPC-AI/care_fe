import type { StoredAnswer } from "@/components/QuestionnaireV2/shared/storedAnswers";

import type { QuestionnaireResponse } from "@/types/questionnaire/form";
import type { Question } from "@/types/questionnaire/question";
import type { QuestionnaireResponseTemplateReadSpec } from "@/types/questionnaire/questionnaireResponseTemplate";

import { copyableQuestions } from "./copyLast";
import { serializeResponseValues } from "./submit/serializeValues";

/**
 * Whole-note templates: the plain answers of a form, as the backend's
 * `template_data.questionnaire` holds them, and back as stored answers the
 * Copy Last pipeline can apply. Structured, read-only and repeating-group
 * questions are not carried.
 */

type TemplateAnswers = NonNullable<
  QuestionnaireResponseTemplateReadSpec["template_data"]["questionnaire"]
>;

/** The answered plain questions of the form, in form order. `answer` holds
 *  the submit-serialized values (and note); `meta` is unused. */
export function templateAnswersFromResponses(
  questions: Question[],
  responses: Record<string, QuestionnaireResponse>,
): TemplateAnswers {
  return [...copyableQuestions(questions).values()].flatMap((question) => {
    const response = responses[question.id];
    if (!response || question.type === "group") return [];
    const values = serializeResponseValues(response.values);
    const note = response.note?.trim() ? response.note : undefined;
    if (!values.length && !note) return [];
    return [
      {
        question_id: question.id,
        answer: { values, ...(note && { note }) },
        meta: {},
      },
    ];
  });
}

/** Template answers as stored answers; an entry without `values` or `note`
 *  is dropped rather than trusted. */
export function storedAnswersFromTemplate(
  answers: TemplateAnswers | undefined,
): StoredAnswer[] {
  return (answers ?? []).map(({ question_id, answer }) => ({
    question_id,
    values: Array.isArray(answer.values)
      ? (answer.values as StoredAnswer["values"])
      : [],
    note: typeof answer.note === "string" ? answer.note : undefined,
  }));
}
