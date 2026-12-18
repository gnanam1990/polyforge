/*
 * A structural check that runs before the OpenUI parser sees a model reply.
 *
 * The parser in @openuidev/lang-core materializes statement references as it
 * parses, and it does not memoize a statement whose subtree holds an
 * unresolved reference. A short program whose statements each reference the
 * next one twice therefore costs exponential time and memory inside
 * parser.parse, before any post-parse node or depth check can run. Deep
 * bracket nesting can also overflow the parser's stack.
 *
 * This module tokenizes the program the way lang-core does (strings in
 * double or single quotes, # and // comments, newline-separated statements
 * at bracket depth 0), builds the statement reference graph and rejects
 * cycles, deep nesting and any statement whose fully expanded reference tree
 * is too large. Counting references with multiplicity over-approximates
 * what the parser materializes, so the check errs on the side of rejecting.
 */

export const MAX_BRACKET_DEPTH = 24;
export const MAX_STATEMENTS = 48;
/** Statement expansions one statement may cost: legitimate screens use under ten. */
export const MAX_EXPANSION = 64;

type Token =
  | { k: "nl" }
  | { k: "open" }
  | { k: "close" }
  | { k: "assign" }
  | { k: "question" }
  | { k: "colon" }
  | { k: "ident"; v: string }
  | { k: "other" };

const isAlpha = (c: string | undefined) => c !== undefined && /[A-Za-z_]/.test(c);
const isWord = (c: string | undefined) => c !== undefined && /[A-Za-z0-9_]/.test(c);
const isDigit = (c: string | undefined) => c !== undefined && c >= "0" && c <= "9";

function skipString(src: string, i: number, quote: string): number {
  i++;
  while (i < src.length) {
    if (src[i] === "\\") i += 2;
    else if (src[i] === quote) return i + 1;
    else i++;
  }
  return i;
}

function skipNumber(src: string, i: number): number {
  while (isDigit(src[i])) i++;
  if (src[i] === "." && isDigit(src[i + 1])) {
    i++;
    while (isDigit(src[i])) i++;
  }
  if (src[i] === "e" || src[i] === "E") {
    i++;
    if (src[i] === "+" || src[i] === "-") i++;
    while (isDigit(src[i])) i++;
  }
  return i;
}

const SINGLE: Record<string, Token> = {
  "\n": { k: "nl" },
  "(": { k: "open" },
  "[": { k: "open" },
  "{": { k: "open" },
  ")": { k: "close" },
  "]": { k: "close" },
  "}": { k: "close" },
  "?": { k: "question" },
  ":": { k: "colon" },
};

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    const single = SINGLE[c];
    if (single) {
      tokens.push(single);
      i++;
    } else if (c === '"' || c === "'") {
      tokens.push({ k: "other" });
      i = skipString(src, i, c);
    } else if (c === "#" || (c === "/" && src[i + 1] === "/")) {
      while (i < src.length && src[i] !== "\n") i++;
    } else if (c === "=" || c === "!" || c === "<" || c === ">") {
      const pair = src[i + 1] === "=";
      tokens.push(c === "=" && !pair ? { k: "assign" } : { k: "other" });
      i += pair ? 2 : 1;
    } else if (isDigit(c)) {
      tokens.push({ k: "other" });
      i = skipNumber(src, i);
    } else if ((c === "$" || c === "@") && isAlpha(src[i + 1])) {
      const start = i;
      i++;
      while (isWord(src[i])) i++;
      // @Action names are not statements; $state names are kept as written.
      tokens.push(c === "@" ? { k: "other" } : { k: "ident", v: src.slice(start, i) });
    } else if (isAlpha(c)) {
      const start = i;
      while (isWord(src[i])) i++;
      tokens.push({ k: "ident", v: src.slice(start, i) });
    } else {
      if (c !== " " && c !== "\t" && c !== "\r") tokens.push({ k: "other" });
      i++;
    }
  }
  return tokens;
}

function maxDepth(tokens: readonly Token[]): number {
  let depth = 0;
  let max = 0;
  for (const token of tokens) {
    if (token.k === "open") max = Math.max(max, ++depth);
    else if (token.k === "close" && depth > 0) depth--;
  }
  return max;
}

/** Statement name → the identifiers in its expression, as lang-core's split() groups them. */
function statements(tokens: readonly Token[]): Map<string, string[]> {
  const result = new Map<string, string[]>();
  let pos = 0;
  while (pos < tokens.length) {
    while (tokens[pos]?.k === "nl") pos++;
    const head = tokens[pos];
    if (!head) break;
    if (head.k !== "ident" || tokens[pos + 1]?.k !== "assign") {
      while (pos < tokens.length && tokens[pos]!.k !== "nl") pos++;
      continue;
    }
    pos += 2;
    const refs = result.get(head.v) ?? [];
    let depth = 0;
    let ternary = 0;
    while (pos < tokens.length) {
      const token = tokens[pos]!;
      if (token.k === "nl" && depth <= 0 && ternary <= 0) {
        let peek = pos + 1;
        while (tokens[peek]?.k === "nl") peek++;
        // lang-core lets a ternary continue on the next line.
        if (tokens[peek]?.k !== "question") break;
      }
      if (token.k === "open") depth++;
      else if (token.k === "close" && depth > 0) depth--;
      else if (token.k === "question" && depth === 0) ternary++;
      else if (token.k === "colon" && depth === 0 && ternary > 0) ternary--;
      else if (token.k === "ident") refs.push(token.v);
      pos++;
    }
    result.set(head.v, refs);
  }
  return result;
}

/** Fully expanded size of each statement's reference tree, or "cycle". */
function expansion(graph: Map<string, string[]>): "cycle" | number {
  const cost = new Map<string, number>();
  const visiting = new Set<string>();
  const visit = (name: string): number | "cycle" => {
    const known = cost.get(name);
    if (known !== undefined) return known;
    if (visiting.has(name)) return "cycle";
    visiting.add(name);
    let total = 1;
    for (const ref of graph.get(name) ?? []) {
      if (!graph.has(ref)) continue;
      const sub = visit(ref);
      if (sub === "cycle") return "cycle";
      // Saturate so the count never grows past the bound.
      total = Math.min(total + sub, MAX_EXPANSION + 1);
    }
    visiting.delete(name);
    cost.set(name, total);
    return total;
  };
  let worst = 0;
  for (const name of graph.keys()) {
    const value = visit(name);
    if (value === "cycle") return "cycle";
    worst = Math.max(worst, value);
  }
  return worst;
}

/** An error message when the program is too costly to parse, otherwise undefined. */
export function structuralError(program: string): string | undefined {
  const tokens = tokenize(program);
  if (maxDepth(tokens) > MAX_BRACKET_DEPTH) return "program nests too deeply";
  const graph = statements(tokens);
  if (graph.size > MAX_STATEMENTS) return "program has too many statements";
  const worst = expansion(graph);
  if (worst === "cycle") return "program has cyclic references";
  if (worst > MAX_EXPANSION) return "program references expand too far";
  return undefined;
}
