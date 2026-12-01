/* A small spreadsheet engine: A1 references, ranges, arithmetic, comparisons and a handful of functions. */

export type CellError = { err: string };
export type Value = number | string | boolean | null | CellError;
export type CellStyle = { bold?: boolean; format?: Format };
export type Format = "general" | "number" | "percent" | "currency";

type Token =
  | { t: "referr" }
  | { t: "str"; v: string }
  | { t: "ref"; r: number; c: number }
  | { t: "num"; v: number }
  | { t: "id"; v: string }
  | { t: string };
type Node =
  | { k: "lit"; v: Value }
  | { k: "ref"; r: number; c: number }
  | { k: "range"; r1: number; c1: number; r2: number; c2: number }
  | { k: "un"; op: string; a: Node }
  | { k: "bin"; op: string; a: Node; b: Node }
  | { k: "fn"; name: string; args: Node[] };

export const isError = (value: unknown): value is CellError => typeof value === "object" && !!value && "err" in value;
const fail = (err: string): never => {
  throw { err };
};

/** 0 → A, 25 → Z, 26 → AA. */
export const columnName = (index: number) => {
  let name = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
};
export const columnIndex = (name: string) => [...name.toUpperCase()].reduce((sum, char) => sum * 26 + char.charCodeAt(0) - 64, 0) - 1;
export const cellName = (row: number, column: number) => `${columnName(column)}${row + 1}`;

const NUMBER = /^\s*([+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|[+-]?\.\d+)\s*(%?)\s*([A-Za-zµ/]{0,4})\s*$/;
/** "1,200", "12%", "3.5 kg" read as numbers. */
export const toNumber = (text: string) => {
  const match = NUMBER.exec(text);
  if (!match) return null;
  const value = parseFloat(match[1].replace(/,/g, ""));
  return match[2] ? value / 100 : value;
};
/** Plain numbers can be reformatted; "3.5 kg" keeps its text. */
export const isPlainNumber = (text: string) => {
  const match = NUMBER.exec(text);
  return !!match && !match[3];
};

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let at = 0;
  while (at < source.length) {
    const rest = source.slice(at);
    let match: RegExpExecArray | null;
    if ((match = /^\s+/.exec(rest))) {
      // whitespace
    } else if ((match = /^#REF!/i.exec(rest))) tokens.push({ t: "referr" });
    else if ((match = /^"((?:[^"]|"")*)"/.exec(rest))) tokens.push({ t: "str", v: match[1].replace(/""/g, '"') });
    else if ((match = /^\$?([A-Za-z]{1,3})\$?(\d+)(?![A-Za-z0-9_(])/.exec(rest))) tokens.push({ t: "ref", r: Number(match[2]) - 1, c: columnIndex(match[1]) });
    else if ((match = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest))) tokens.push({ t: "num", v: parseFloat(match[0]) });
    else if ((match = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(rest))) tokens.push({ t: "id", v: match[0].toUpperCase() });
    else if ((match = /^(?:<=|>=|<>|[-+*/^&=<>%(),:])/.exec(rest))) tokens.push({ t: match[0] });
    else fail("#NAME?");
    at += match![0].length;
  }
  return tokens;
}

const COMPARE = ["=", "<>", "<", ">", "<=", ">="];

function parse(source: string): Node {
  const tokens = tokenize(source);
  let at = 0;
  const is = (type: string) => tokens[at]?.t === type;
  const take = (type: string) => {
    if (!is(type)) fail("#NAME?");
    return tokens[at++];
  };
  const binary = (next: () => Node, ops: string[]) => () => {
    let node = next();
    while (tokens[at] && ops.includes(tokens[at].t)) node = { k: "bin", op: tokens[at++].t, a: node, b: next() };
    return node;
  };
  const primary = (): Node => {
    const token = tokens[at++];
    if (!token) return fail("#NAME?");
    if (token.t === "num" || token.t === "str") return { k: "lit", v: (token as { v: Value }).v };
    if (token.t === "referr") return { k: "lit", v: { err: "#REF!" } };
    if (token.t === "ref") {
      const start = token as { r: number; c: number };
      if (!is(":")) return { k: "ref", r: start.r, c: start.c };
      at++;
      const end = take("ref") as { r: number; c: number };
      return { k: "range", r1: Math.min(start.r, end.r), c1: Math.min(start.c, end.c), r2: Math.max(start.r, end.r), c2: Math.max(start.c, end.c) };
    }
    if (token.t === "id") {
      const name = (token as { v: string }).v;
      if (is("(")) {
        at++;
        const args: Node[] = [];
        if (!is(")")) {
          args.push(expression());
          while (is(",")) {
            at++;
            args.push(expression());
          }
        }
        take(")");
        return { k: "fn", name, args };
      }
      return name === "TRUE" || name === "FALSE" ? { k: "lit", v: name === "TRUE" } : { k: "lit", v: { err: "#NAME?" } };
    }
    if (token.t === "(") {
      const inner = expression();
      take(")");
      return inner;
    }
    return fail("#NAME?");
  };
  const percent = () => {
    let node = primary();
    while (is("%")) {
      at++;
      node = { k: "bin", op: "/", a: node, b: { k: "lit", v: 100 } };
    }
    return node;
  };
  const unary = (): Node => (is("-") || is("+") ? { k: "un", op: tokens[at++].t, a: unary() } : percent());
  const expression = binary(binary(binary(binary(binary(unary, ["^"]), ["*", "/"]), ["+", "-"]), ["&"]), COMPARE);
  const tree = expression();
  if (at < tokens.length) fail("#NAME?");
  return tree;
}

/** Values of a sheet, computed on demand and remembered; circular references give #REF!. */
export function evaluator(read: (row: number, column: number) => string) {
  const cache = new Map<number, Value | Value[]>();
  const visiting = new Set<number>();
  const cell = (row: number, column: number): Value => {
    if (row < 0 || column < 0 || column > 16383) return { err: "#REF!" };
    const key = row * 16384 + column;
    const known = cache.get(key);
    if (known !== undefined) return known as Value;
    if (visiting.has(key)) return { err: "#REF!" };
    const text = read(row, column);
    let value: Value;
    if (text.startsWith("=") && text.length > 1) {
      visiting.add(key);
      value = formula(text.slice(1));
      visiting.delete(key);
    } else value = text.trim() ? (toNumber(text) ?? text) : null;
    cache.set(key, value);
    return value;
  };
  const single = (value: Value | Value[]): Value => (Array.isArray(value) ? fail("#VALUE!") : value);
  const num = (input: Value | Value[]): number => {
    const value = single(input);
    if (value === null) return 0;
    if (typeof value === "number") return value;
    if (typeof value === "boolean") return +value;
    if (isError(value)) throw value;
    const parsed = toNumber(value);
    return parsed === null ? fail("#VALUE!") : parsed;
  };
  const text = (input: Value | Value[]): string => {
    const value = single(input);
    if (isError(value)) throw value;
    return value === null ? "" : typeof value === "boolean" ? (value ? "TRUE" : "FALSE") : String(value);
  };
  const rank = (value: Value) => (typeof value === "number" ? 1 : typeof value === "string" ? 2 : 3);
  const compare = (left: Value, right: Value) => {
    if (isError(left)) throw left;
    if (isError(right)) throw right;
    const blank = (other: Value) => (typeof other === "string" ? "" : typeof other !== "boolean" && 0);
    const a = left === null ? blank(right) : left;
    const b = right === null ? blank(left) : right;
    if (rank(a) !== rank(b)) return rank(a) - rank(b);
    return typeof a === "string" ? a.toLowerCase().localeCompare(String(b).toLowerCase()) : Number(a) - Number(b);
  };
  const numbers = (args: Node[]) => {
    const list: number[] = [];
    for (const arg of args) {
      const value = evaluate(arg);
      if (Array.isArray(value)) {
        for (const item of value) {
          if (isError(item)) throw item;
          if (typeof item === "number") list.push(item);
        }
      } else if (arg.k === "ref") {
        if (typeof value === "number") list.push(value);
      } else list.push(num(value));
    }
    return list;
  };
  const tally = (args: Node[], any: boolean) => {
    let total = 0;
    for (const arg of args) {
      let value: Value | Value[];
      try {
        value = evaluate(arg);
      } catch {
        continue;
      }
      for (const item of Array.isArray(value) ? value : [value]) if (any ? item !== null && item !== "" : typeof item === "number") total++;
    }
    return total;
  };
  const call = (name: string, args: Node[]): Value => {
    const sum = (list: number[]) => list.reduce((total, value) => total + value, 0);
    switch (name) {
      case "SUM":
        return sum(numbers(args));
      case "AVERAGE": {
        const list = numbers(args);
        return list.length ? sum(list) / list.length : fail("#DIV/0!");
      }
      case "MIN":
      case "MAX": {
        const list = numbers(args);
        return list.length ? (name === "MIN" ? Math.min(...list) : Math.max(...list)) : 0;
      }
      case "COUNT":
        return tally(args, false);
      case "COUNTA":
        return tally(args, true);
      case "ABS":
        return args.length === 1 ? Math.abs(num(evaluate(args[0]))) : fail("#VALUE!");
      case "ROUND": {
        if (args.length < 1 || args.length > 2) fail("#VALUE!");
        const value = num(evaluate(args[0]));
        const scale = 10 ** Math.trunc(args[1] ? num(evaluate(args[1])) : 0);
        return (Math.sign(value) * Math.round(Math.abs(value) * scale * (1 + 2 ** -52))) / scale;
      }
      case "IF": {
        if (args.length < 2 || args.length > 3) fail("#VALUE!");
        const test = single(evaluate(args[0]));
        if (isError(test)) throw test;
        if (typeof test === "string") fail("#VALUE!");
        const yes = typeof test === "boolean" ? test : !!test;
        const branch = yes ? args[1] : args[2];
        if (!branch) return yes ? 0 : false;
        const value = single(evaluate(branch));
        return value === null ? 0 : value;
      }
      default:
        return fail("#NAME?");
    }
  };
  const evaluate = (node: Node): Value | Value[] => {
    switch (node.k) {
      case "lit":
        if (isError(node.v)) throw node.v;
        return node.v;
      case "ref": {
        const value = cell(node.r, node.c);
        if (isError(value)) throw value;
        return value;
      }
      case "range": {
        if (node.r1 < 0 || node.c1 < 0) fail("#REF!");
        const list: Value[] = [];
        for (let row = node.r1; row <= node.r2; row++) for (let column = node.c1; column <= node.c2; column++) list.push(cell(row, column));
        return list;
      }
      case "un": {
        const value = num(evaluate(node.a));
        return node.op === "-" ? -value : value;
      }
      case "fn":
        return call(node.name, node.args);
      case "bin": {
        if (node.op === "&") return text(evaluate(node.a)) + text(evaluate(node.b));
        if (COMPARE.includes(node.op)) {
          const order = compare(single(evaluate(node.a)), single(evaluate(node.b)));
          return { "=": order === 0, "<>": order !== 0, "<": order < 0, ">": order > 0, "<=": order <= 0, ">=": order >= 0 }[node.op]!;
        }
        const a = num(evaluate(node.a));
        const b = num(evaluate(node.b));
        if (node.op === "+") return a + b;
        if (node.op === "-") return a - b;
        if (node.op === "*") return a * b;
        if (node.op === "^") return a ** b;
        return b === 0 ? fail("#DIV/0!") : a / b;
      }
    }
  };
  const formula = (source: string): Value => {
    try {
      const value = single(evaluate(parse(source)));
      return typeof value === "number" && !Number.isFinite(value) ? { err: "#NUM!" } : value === null ? 0 : value;
    } catch (error) {
      return isError(error) ? { err: error.err } : { err: "#NAME?" };
    }
  };
  return cell;
}

const REFERENCE = /(?<![A-Za-z0-9_$.])(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?::(\$?)([A-Za-z]{1,3})(\$?)(\d+))?(?![A-Za-z0-9_(])/g;
type Move = (row: number, column: number, part: "one" | "start" | "end", fixedRow: boolean, fixedColumn: boolean) => [number, number] | null;

/** Rewrite every reference outside string literals; a reference that falls off the sheet becomes #REF!. */
export const moveReferences = (source: string, move: Move) =>
  source
    .split(/("(?:[^"]|"")*")/)
    .map((part, index) =>
      index % 2
        ? part
        : part.replace(REFERENCE, (_match, fc: string, col: string, fr: string, row: string, fc2?: string, col2?: string, fr2?: string, row2?: string) => {
            const start = move(Number(row) - 1, columnIndex(col), col2 === undefined ? "one" : "start", !!fr, !!fc);
            if (col2 === undefined) return start ? `${fc}${columnName(start[1])}${fr}${start[0] + 1}` : "#REF!";
            const end = move(Number(row2) - 1, columnIndex(col2), "end", !!fr2, !!fc2);
            return !start || !end || start[0] > end[0] || start[1] > end[1]
              ? "#REF!"
              : `${fc}${columnName(start[1])}${fr}${start[0] + 1}:${fc2}${columnName(end[1])}${fr2}${end[0] + 1}`;
          }),
    )
    .join("");

/** A formula copied by an offset: relative references follow, $-fixed ones stay. */
export const shiftFormula = (source: string, rows: number, columns: number) =>
  source.startsWith("=")
    ? moveReferences(source, (row, column, _part, fixedRow, fixedColumn) => {
        const r = fixedRow ? row : row + rows;
        const c = fixedColumn ? column : column + columns;
        return r < 0 || c < 0 ? null : [r, c];
      })
    : source;
