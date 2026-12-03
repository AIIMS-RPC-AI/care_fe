import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { QuestionnaireResponse } from "@/types/questionnaire/form";
import type { Question } from "@/types/questionnaire/question";

import { copyLastResponses } from "./copyLast";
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

describe("repeating group rows", () => {
  const group = q("items", {
    type: "group",
    repeats: true,
    questions: [q("item"), q("qty", { type: "integer" })],
  });
  const row = (item: string, qty: number) => [
    r("item", [{ type: "string", value: item }]),
    r("qty", [{ type: "number", value: qty }]),
  ];
  const saved = templateAnswersFromResponses([group], {
    items: {
      ...r("items", []),
      sub_results: [row("Catheter", 1), row("Cover", 2)],
    },
  });

  it("saves the rows and loads them as editable rows", () => {
    assert.equal(saved.length, 1);
    const stored = storedAnswersFromTemplate(saved);
    assert.equal(stored[0].sub_results?.length, 2);
    const { responses, copied } = copyLastResponses([group], stored);
    assert.equal(copied, 1);
    const rows = responses.items.sub_results ?? [];
    assert.equal(rows.length, 2);
    assert.deepEqual(
      rows.map((entries) =>
        entries.map((entry) => entry.values.map((v) => v.value)),
      ),
      [
        [["Catheter"], [1]],
        [["Cover"], [2]],
      ],
    );
  });

  it("skips a group with no rows and an old template without rows", () => {
    assert.deepEqual(
      templateAnswersFromResponses([group], {
        items: { ...r("items", []), sub_results: [] },
      }),
      [],
    );
    const old = storedAnswersFromTemplate([
      { question_id: "a", answer: { values: [{ value: "x" }] }, meta: {} },
    ]);
    assert.equal(old[0].sub_results, undefined);
  });

  it("ignores a group the form no longer has", () => {
    const { responses, copied } = copyLastResponses(
      [q("other")],
      storedAnswersFromTemplate(saved),
    );
    assert.equal(copied, 0);
    assert.equal(responses.items, undefined);
  });
});
