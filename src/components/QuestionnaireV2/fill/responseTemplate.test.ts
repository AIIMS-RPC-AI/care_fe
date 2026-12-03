import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { QuestionnaireResponse } from "@/types/questionnaire/form";
import type { Question } from "@/types/questionnaire/question";

import {
  storedAnswersFromTemplate,
  templateAnswersFromResponses,
} from "./responseTemplate";

const q = (id: string, extra: Partial<Question> = {}) =>
  ({ id, text: id, type: "string", ...extra }) as unknown as Question;

const r = (
  id: string,
  values: QuestionnaireResponse["values"],
  note?: string,
): QuestionnaireResponse => ({
  question_id: id,
  link_id: id,
  structured_type: null,
  values,
  note,
});

describe("templateAnswersFromResponses", () => {
  const questions = [
    q("a"),
    q("b"),
    q("ro", { read_only: true }),
    q("s", { type: "structured" }),
    q("n"),
  ];
  const out = templateAnswersFromResponses(questions, {
    a: r("a", [{ type: "string", value: "x" }]),
    b: r("b", [{ type: "string", value: "  " }]),
    ro: r("ro", [{ type: "string", value: "y" }]),
    s: r("s", [{ type: "string", value: "z" }]),
    n: r("n", [], "just a note"),
  });

  it("keeps answered plain questions and notes only", () => {
    assert.deepEqual(
      out.map((entry) => entry.question_id),
      ["a", "n"],
    );
  });

  it("round-trips to stored answers", () => {
    assert.deepEqual(storedAnswersFromTemplate(out), [
      { question_id: "a", values: [{ value: "x" }], note: undefined },
      { question_id: "n", values: [], note: "just a note" },
    ]);
  });

  it("tolerates empty or malformed answers", () => {
    assert.deepEqual(storedAnswersFromTemplate(undefined), []);
    assert.deepEqual(
      storedAnswersFromTemplate([{ question_id: "a", answer: {}, meta: {} }]),
      [{ question_id: "a", values: [], note: undefined }],
    );
  });
});
