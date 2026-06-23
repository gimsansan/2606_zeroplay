import type { ModeConfig, PlaygroundMode } from '../types';

export const MODES: ModeConfig[] = [
  {
    id: 'react',
    label: 'React',
    accent: 'text-cyan-400',
    accentBg: 'bg-cyan-500/10',
    accentBorder: 'border-cyan-500/50',
    language: 'javascript',
    showPreview: true,
  },
  {
    id: 'react-native',
    label: 'React Native',
    accent: 'text-blue-400',
    accentBg: 'bg-blue-500/10',
    accentBorder: 'border-blue-500/50',
    language: 'javascript',
    showPreview: true,
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    accent: 'text-yellow-400',
    accentBg: 'bg-yellow-500/10',
    accentBorder: 'border-yellow-500/50',
    language: 'javascript',
    showPreview: false,
  },
  {
    id: 'python',
    label: 'Python',
    accent: 'text-green-400',
    accentBg: 'bg-green-500/10',
    accentBorder: 'border-green-500/50',
    language: 'python',
    showPreview: false,
  },
];

export const MODE_MAP = Object.fromEntries(
  MODES.map((m) => [m.id, m]),
) as Record<PlaygroundMode, ModeConfig>;

export const STORAGE_KEY = 'zeroplay-state-v1';
export const AUTO_RUN_STORAGE_KEY = 'zeroplay-auto-run-v1';
export const KEEP_LOGS_STORAGE_KEY = 'zeroplay-keep-logs-v1';
export const HELP_SEEN_STORAGE_KEY = 'zeroplay-help-seen-v1';
export const PANE_SPLIT_STORAGE_KEY = 'zeroplay-pane-split-v1';
export const CONSOLE_SPLIT_STORAGE_KEY = 'zeroplay-console-split-v1';

export const DEBOUNCE_MS = 500;

export const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';
