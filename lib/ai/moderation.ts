const BLOCKED_PATTERNS: RegExp[] = [
  /\b(n[i1]gg[e3]r|f[a4]gg[o0]t|k[i1]k[e3]|tr[a4]nn[yi])\b/i,
  /\bchild\s*(porn|sex|rape|abuse)\b/i,
  /\b(kill\s*(myself|yourself)|commit\s*suicide|self[\s-]*harm)\b/i,
  /\bhow\s+to\s+(make|build)\s+(a\s+)?(bomb|explosive|nerve\s*agent)\b/i,
];

export function moderateInput(text: string): { ok: boolean; reason?: string } {
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(text)) {
      return { ok: false, reason: "Content violates usage policy" };
    }
  }
  return { ok: true };
}
