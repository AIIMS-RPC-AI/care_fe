import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { QuestionnaireResponse } from "@/types/questionnaire/form";
import type { Question } from "@/types/questionnaire/question";

import { buildReviewRows, selectCopiedResponses } from "./copyLastReview";

const question = (id: string, children: Question[] = []) =>
  ({
    id,
    text: `Q ${id}`,
    type: children.length ? "group" : "string",
    questions: children,
  }) as unknown as Question;

const response = (
  id: string,
  values: QuestionnaireResponse["values"],
  extra: Partial<QuestionnaireResponse> = {},
): QuestionnaireResponse => ({
  question_id: id,
  link_id: id,
  structured_type: null,
  values,
  ...extra,
});

const copied = {
  a: response("a", [{ type: "string", value: "x" }]),
  b: response("b", []),
  c: response("c", [{ type: "string", value: "z" }]),
};

describe("buildReviewRows", () => {
  const rows = buildReviewRows(
    [question("a"), question("g", [question("b"), question("c")])],
    copied,
    [{ question_id: "c", taken_at: "2026-01-02" }],
    "2026-01-01",
  );

  it("lists answered questions in form order and skips cleared ones", () => {
    assert.deepEqual(
      rows.map((row) => row.questionId),
      ["a", "c"],
    );
  });

  it("dates a row by its own taken_at, else the response", () => {
    assert.deepEqual(
      rows.map((row) => row.recordedAt),
      ["2026-01-01", "2026-01-02"],
    );
  });

  it("leaves observations and formulas unticked", () => {
    const flagged = [
      { ...question("a"), is_observation: true } as Question,
      { ...question("b"), formula: "sum(x)" } as Question,
      question("c"),
    ];
    const got = buildReviewRows(
      flagged,
      {
        a: response("a", [{ type: "string", value: "1" }]),
        b: response("b", [{ type: "string", value: "2" }]),
        c: response("c", [{ type: "string", value: "3" }]),
      },
      [],
      null,
    );
    assert.deepEqual(
      got.map((row) => row.defaultSelected),
      [false, false, true],
    );
  });

  it("is empty when nothing was answered", () => {
    assert.deepEqual(buildReviewRows([question("b")], copied, [], null), []);
  });
});

describe("selectCopiedResponses", () => {
  it("keeps only ticked questions", () => {
    assert.deepEqual(
      Object.keys(selectCopiedResponses(copied, new Set(["c"]))),
      ["c"],
    );
  });

  it("applies nothing when all are unticked", () => {
    assert.deepEqual(selectCopiedResponses(copied, new Set()), {});
  });
});
