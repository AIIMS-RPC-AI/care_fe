import assert from "node:assert/strict";
import { test } from "node:test";

import { formatPartialDate } from "@/components/Questionnaire/ResourceResponses/response";
import { reviveDraftResponses } from "@/components/QuestionnaireV2/fill/draft/fillDraftCore";
import { serializeResponseValues } from "@/components/QuestionnaireV2/fill/submit/serializeValues";
import { coerceResponseValue } from "@/components/QuestionnaireV2/fill/useFillActions";
import type { QuestionnaireResponse } from "@/types/questionnaire/form";
import type { Question } from "@/types/questionnaire/question";

import { restoreStoredValue } from "./storedAnswers";

const dateQuestion = { type: "date" } as Question;

test("partial dates save and reload at the precision typed", () => {
  for (const value of ["2019", "2019-03"]) {
    assert.deepEqual(serializeResponseValues([{ type: "date", value }]), [
      { value },
    ]);
    assert.deepEqual(restoreStoredValue(dateQuestion, { value }).value, value);
  }
});

test("a full date still saves as YYYY-MM-DD and reloads as a Date", () => {
  const day = new Date(2019, 2, 14);
  assert.deepEqual(serializeResponseValues([{ type: "date", value: day }]), [
    { type: "date", value: "2019-03-14" },
  ]);
  const restored = restoreStoredValue(dateQuestion, { value: "2019-03-14" });
  assert.ok(restored.value instanceof Date);
});

test("drafts keep partial dates as strings and revive full ones", () => {
  const draft = {
    q: {
      question_id: "q",
      values: [
        { type: "date", value: "2019-03" },
        { type: "date", value: "2019-03-14T00:00:00.000Z" },
      ],
    },
  } as unknown as Record<string, QuestionnaireResponse>;
  const [partial, full] = reviveDraftResponses(draft).q.values;
  assert.equal(partial.value, "2019-03");
  assert.ok(full.value instanceof Date);
});

test("partial dates display without an invented day", () => {
  assert.equal(formatPartialDate("2019"), "2019");
  assert.equal(formatPartialDate("2019-03"), "03/2019");
  assert.equal(formatPartialDate("2019-03-14"), undefined);
});

test("programmatic fill takes partial dates only where the question allows them", () => {
  const partialQ = {
    type: "date",
    link_id: "onset",
    styling_metadata: { vg_control: "vg_partial_date" },
  } as Question;
  const plainQ = { type: "date", link_id: "dob" } as Question;
  for (const raw of ["2019", "2019-03"]) {
    assert.deepEqual(coerceResponseValue(partialQ, raw), {
      ok: true,
      value: { type: "date", value: raw },
    });
    assert.equal(coerceResponseValue(plainQ, raw).ok, false);
  }
  assert.equal(coerceResponseValue(partialQ, "2019-13").ok, false);
  const full = coerceResponseValue(partialQ, "2019-03-14");
  assert.ok(full.ok && full.value.value instanceof Date);
});
