import type { PlaygroundMode } from '../types';
import { DEFAULT_CODE } from '../constants/defaultCode';

function isBalancedDelimiters(code: string): boolean {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  let inString: '"' | "'" | null = null;
  let escape = false;

  for (const ch of code) {
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escape = true;
      continue;
    }
    if (inString) {
      if (ch === inString) inString = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
      continue;
    }
    if (ch === ')' || ch === ']' || ch === '}') {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }

  return !inString && stack.length === 0;
}

function isValidReactLikeCode(code: string): boolean {
  if (!isBalancedDelimiters(code)) return false;
  return /\brender\s*[<(]/.test(code);
}

function isValidJavaScriptCode(code: string): boolean {
  try {
    // eslint-disable-next-line no-new-func
    new Function(code);
    return isBalancedDelimiters(code);
  } catch {
    return false;
  }
}

function isValidPythonCode(code: string): boolean {
  return isBalancedDelimiters(code);
}

export function isCodeValidForMode(mode: PlaygroundMode, code: string): boolean {
  if (code.trim() === '') return true;

  switch (mode) {
    case 'react':
    case 'react-native':
      return isValidReactLikeCode(code);
    case 'javascript':
      return isValidJavaScriptCode(code);
    case 'python':
      return isValidPythonCode(code);
    default:
      return true;
  }
}

export function sanitizeCodeForMode(mode: PlaygroundMode, code: string): string {
  if (isCodeValidForMode(mode, code)) return code;
  return DEFAULT_CODE[mode];
}

export function sanitizeCodes(
  codes: Partial<Record<PlaygroundMode, string>>,
): Record<PlaygroundMode, string> {
  const modes: PlaygroundMode[] = ['react', 'react-native', 'javascript', 'python'];
  return Object.fromEntries(
    modes.map((mode) => [
      mode,
      sanitizeCodeForMode(mode, codes[mode] ?? DEFAULT_CODE[mode]),
    ]),
  ) as Record<PlaygroundMode, string>;
}
