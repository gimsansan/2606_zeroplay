export type PlaygroundMode = 'react' | 'react-native' | 'javascript' | 'python';

export type ConsoleLogLevel = 'log' | 'warn' | 'error' | 'info' | 'render';

export interface ConsoleEntry {
  id: string;
  level: ConsoleLogLevel;
  message: string;
  timestamp: Date;
}

export interface ModeConfig {
  id: PlaygroundMode;
  label: string;
  accent: string;
  accentBg: string;
  accentBorder: string;
  language: string;
  showPreview: boolean;
}

export interface UrlState {
  mode: PlaygroundMode;
  code: string;
}

export interface RenderEvent {
  id: string;
  componentName: string;
  timestamp: Date;
  reason?: string;
}
