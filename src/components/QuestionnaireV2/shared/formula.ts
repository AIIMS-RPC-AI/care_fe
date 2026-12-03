/**
 * Safe evaluator for calculated questions (`Question.formula`), e.g.
 * `sum(phq9_1, phq9_2) + round(x / 2)`. A hand-written parser, never
 * eval/Function. Supports numbers, + - * /, unary minus, parentheses,
 * sum/min/max/round and references to other questions by link_id
 * (`[A-Za-z_][A-Za-z0-9_]*`).
 */

export type FormulaNode =
  | { kind: "num"; value: number }
  | { kind: "ref"; linkId: string }
  | { kind: "neg"; arg: FormulaNode }
  | {
      kind: "bin";
      op: "+" | "-" | "*" | "/";
      left: FormulaNode;
      right: FormulaNode;
    }
  | { kind: "call"; fn: FormulaFunction; args: FormulaNode[] };

const FUNCTIONS = ["sum", "min", "max", "round"] as const;
type FormulaFunction = (typeof FUNCTIONS)[number];

export class FormulaError extends Error {}

export interface ParsedFormula {
  ast: FormulaNode;
  /** Distinct link_ids the formula reads. */
  refs: string[];
}

const TOKEN = /\s*(?:(\d+(?:\.\d+)?|\.\d+)|([A-Za-z_][A-Za-z0-9_]*)|(.))/gy;

type Token = { type: "num" | "id" | "op"; text: string };

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  TOKEN.lastIndex = 0;
  for (;;) {
    if (
      TOKEN.lastIndex >= source.length ||
      !source.slice(TOKEN.lastIndex).trim()
    )
      return tokens;
    const m = TOKEN.exec(source);
    if (!m) return tokens;
    if (m[1] !== undefined) tokens.push({ type: "num", text: m[1] });
    else if (m[2] !== undefined) tokens.push({ type: "id", text: m[2] });
    else tokens.push({ type: "op", text: m[3] });
  }
}

/** Parses `source`; throws FormulaError on any malformed input. */
export function parseFormula(source: string): ParsedFormula {
  const tokens = tokenize(source);
  if (tokens.length === 0) throw new FormulaError("empty formula");
  let pos = 0;
  const refs = new Set<string>();
  const peek = () => tokens[pos];
  const eatOp = (text: string) => {
    if (peek()?.type === "op" && peek().text === text) {
      pos++;
      return true;
    }
    return false;
  };
  const expectOp = (text: string) => {
    if (!eatOp(text)) throw new FormulaError(`expected "${text}"`);
  };

  const parseExpr = (): FormulaNode => {
    let left = parseTerm();
    for (;;) {
      const op = eatOp("+") ? "+" : eatOp("-") ? "-" : null;
      if (!op) return left;
      left = { kind: "bin", op, left, right: parseTerm() };
    }
  };
  const parseTerm = (): FormulaNode => {
    let left = parseUnary();
    for (;;) {
      const op = eatOp("*") ? "*" : eatOp("/") ? "/" : null;
      if (!op) return left;
      left = { kind: "bin", op, left, right: parseUnary() };
    }
  };
  const parseUnary = (): FormulaNode =>
    eatOp("-") ? { kind: "neg", arg: parseUnary() } : parsePrimary();
  const parsePrimary = (): FormulaNode => {
    const token = tokens[pos++];
    if (!token) throw new FormulaError("unexpected end of formula");
    if (token.type === "num") return { kind: "num", value: Number(token.text) };
    if (token.type === "op") {
      if (token.text !== "(")
        throw new FormulaError(`unexpected "${token.text}"`);
      const inner = parseExpr();
      expectOp(")");
      return inner;
    }
    if (!eatOp("(")) {
      refs.add(token.text);
      return { kind: "ref", linkId: token.text };
    }
    const fn = FUNCTIONS.find((name) => name === token.text);
    if (!fn) throw new FormulaError(`unknown function "${token.text}"`);
    const args: FormulaNode[] = [];
    if (!eatOp(")")) {
      do args.push(parseExpr());
      while (eatOp(","));
      expectOp(")");
    }
    if (args.length === 0 || (fn === "round" && args.length !== 1))
      throw new FormulaError(`wrong argument count for ${fn}`);
    return { kind: "call", fn, args };
  };

  const ast = parseExpr();
  if (pos < tokens.length)
    throw new FormulaError(`unexpected "${tokens[pos].text}"`);
  return { ast, refs: [...refs] };
}

/**
 * Evaluates a parsed formula. `resolve` returns a reference's number, or
 * undefined when unanswered/non-numeric. Returns undefined (no partial
 * score) when any reference is unresolved or the result is not finite
 * (e.g. division by zero).
 */
export function evaluateFormula(
  { ast }: ParsedFormula,
  resolve: (linkId: string) => number | undefined,
): number | undefined {
  const run = (node: FormulaNode): number => {
    switch (node.kind) {
      case "num":
        return node.value;
      case "ref": {
        const value = resolve(node.linkId);
        if (value === undefined) throw new FormulaError("unanswered");
        return value;
      }
      case "neg":
        return -run(node.arg);
      case "bin": {
        const l = run(node.left);
        const r = run(node.right);
        return node.op === "+"
          ? l + r
          : node.op === "-"
            ? l - r
            : node.op === "*"
              ? l * r
              : l / r;
      }
      case "call": {
        const values = node.args.map(run);
        if (node.fn === "sum") return values.reduce((a, b) => a + b, 0);
        if (node.fn === "min") return Math.min(...values);
        if (node.fn === "max") return Math.max(...values);
        return Math.round(values[0]);
      }
    }
  };
  try {
    const result = run(ast);
    return Number.isFinite(result) ? result : undefined;
  } catch (error) {
    if (error instanceof FormulaError) return undefined;
    throw error;
  }
}
