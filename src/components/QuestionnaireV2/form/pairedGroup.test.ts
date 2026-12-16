import assert from "node:assert/strict";
import { test } from "node:test";

import type { Question } from "@/types/questionnaire/question";

import { isPairedGroup } from "./PairedGroup";

const child = (extra: Partial<Question> = {}) =>
  ({ id: "c", link_id: "c", text: "c", type: "integer", ...extra }) as Question;
const group = (kids: Question[]) =>
  ({
    id: "g",
    link_id: "g",
    text: "BP",
    type: "group",
    styling_metadata: { vg_control: "vg_paired" },
    questions: kids,
  }) as Question;

test("paired layout only for two plain integer children", () => {
  assert.equal(isPairedGroup(group([child(), child()])), true);
  assert.equal(isPairedGroup(group([child()])), false);
  assert.equal(
    isPairedGroup(group([child(), child({ type: "decimal" })])),
    false,
  );
});

test("children with their own logic keep the stock layout", () => {
  for (const extra of [
    { read_only: true },
    { formula: "a + 1" },
    { enable_when: [{ question: "x", operator: "exists", answer: true }] },
  ] as Partial<Question>[]) {
    assert.equal(isPairedGroup(group([child(), child(extra)])), false);
  }
});
