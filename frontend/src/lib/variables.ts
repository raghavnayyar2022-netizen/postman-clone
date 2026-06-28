import type { Environment } from "./types";

const VAR_PATTERN = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;

export function getVariableMap(env: Environment | null | undefined): Record<string, string> {
  if (!env) return {};
  const map: Record<string, string> = {};
  for (const v of env.variables) {
    if (v.enabled && v.key) {
      map[v.key] = v.value;
    }
  }
  return map;
}

export function resolveVariables(text: string, variables: Record<string, string>): string {
  if (!text) return text;
  return text.replace(VAR_PATTERN, (match, key) => {
    return key in variables ? variables[key] : match;
  });
}

/** Returns array of {text, isVar, isResolved} segments for highlighting {{vars}} in UI. */
export function tokenizeForHighlight(
  text: string,
  variables: Record<string, string>
): { text: string; isVar: boolean; isResolved: boolean }[] {
  if (!text) return [{ text: "", isVar: false, isResolved: false }];

  const segments: { text: string; isVar: boolean; isResolved: boolean }[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(VAR_PATTERN);

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), isVar: false, isResolved: false });
    }
    const key = match[1];
    segments.push({
      text: match[0],
      isVar: true,
      isResolved: key in variables,
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), isVar: false, isResolved: false });
  }

  return segments;
}
