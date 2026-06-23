import type { ConsoleEntry, ConsoleLogLevel } from '../types';

let entryCounter = 0;

export function createLogEntry(
  level: ConsoleLogLevel,
  message: string,
): ConsoleEntry {
  return {
    id: `log-${++entryCounter}-${Date.now()}`,
    level,
    message,
    timestamp: new Date(),
  };
}

export function formatArg(arg: unknown): string {
  if (arg === undefined) return 'undefined';
  if (arg === null) return 'null';
  if (typeof arg === 'string') return arg;
  if (typeof arg === 'number' || typeof arg === 'boolean') return String(arg);
  if (arg instanceof Error) return `${arg.name}: ${arg.message}`;
  try {
    return JSON.stringify(arg, null, 2);
  } catch {
    return String(arg);
  }
}

export function formatArgs(args: unknown[]): string {
  return args.map(formatArg).join(' ');
}
