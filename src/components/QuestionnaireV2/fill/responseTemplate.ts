import type { StoredAnswer } from "@/components/QuestionnaireV2/shared/storedAnswers";

import type { QuestionnaireResponse } from "@/types/questionnaire/form";
import type { Question } from "@/types/questionnaire/question";
import type { QuestionnaireResponseTemplateReadSpec } from "@/types/questionnaire/questionnaireResponseTemplate";

import { copyableQuestions } from "./copyLast";
import { serializeQuestionResults } from "./submit/serializeQuestionResults";
import { serializeResponseValues } from "./submit/serializeValues";

/**
 * Whole-note templates: the plain answers of a form, as the backend's
 * `template_data.questionnaire` holds them, and back as stored answers the
 * Copy Last pipeline can apply. A repeating group carries its rows as
 * `answer.sub_results`, the submit shape. Structured and read-only questions
 * are not carried.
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
  return [...copyableQuestions(questions).values()].flatMap(
    (question): TemplateAnswers => {
      const response = responses[question.id];
      if (!response) return [];
      if (question.type === "group") {
        const children = question.questions ?? [];
        const rows = (response.sub_results ?? [])
          .map((row) =>
            serializeQuestionResults(
              children,
              Object.fromEntries(
                row.map((entry) => [entry.question_id, entry]),
              ),
            ),
          )
          .filter((row) => row.length > 0);
        return rows.length
          ? [
              {
                question_id: question.id,
                answer: { values: [], sub_results: rows },
                meta: {},
              },
            ]
          : [];
      }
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
    },
  );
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
    ...(Array.isArray(answer.sub_results) && {
      sub_results: answer.sub_results as StoredAnswer["sub_results"],
    }),
  }));
}
