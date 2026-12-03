import assert from "node:assert/strict";
import { test } from "node:test";

import { FormulaError, evaluateFormula, parseFormula } from "./formula";

const calc = (src: string, vars: Record<string, number> = {}) =>
  evaluateFormula(parseFormula(src), (id) => vars[id]);

test("precedence, unary minus and parentheses", () => {
  assert.equal(calc("1 + 2 * 3"), 7);
  assert.equal(calc("(1 + 2) * 3"), 9);
  assert.equal(calc("10 - 4 - 3"), 3);
  assert.equal(calc("-2 * -3"), 6);
  assert.equal(calc("8 / 2 / 2"), 2);
});

test("functions and references", () => {
  assert.equal(calc("sum(a, b, 1)", { a: 2, b: 3 }), 6);
  assert.equal(calc("min(a, b) + max(a, b)", { a: 2, b: 3 }), 5);
  assert.equal(calc("round(a / 2)", { a: 5 }), 3);
  assert.deepEqual(parseFormula("a + sum(a, b)").refs, ["a", "b"]);
});

test("any unanswered reference gives no result", () => {
  assert.equal(calc("a + b", { a: 1 }), undefined);
  assert.equal(calc("sum(a, b)", {}), undefined);
});

test("division by zero is empty", () => {
  assert.equal(calc("1 / 0"), undefined);
  assert.equal(calc("a / (b - b)", { a: 1, b: 1 }), undefined);
});

test("malformed formulas throw FormulaError", () => {
  for (const bad of [
    "",
    "1 +",
    "(1",
    "1 2",
    "foo(1)",
    "round(1, 2)",
    "sum()",
    "1 $ 2",
    "a.b",
    "__proto__(",
  ])
    assert.throws(() => parseFormula(bad), FormulaError, bad);
});
