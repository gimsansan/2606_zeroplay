import { useEffect, useRef } from 'react';
import { Terminal, Paintbrush, Trash2 } from 'lucide-react';
import { RENDER_TRACKING_SNIPPET_HINT } from '../Editor/registerRenderTrackingSnippet';
import type { ConsoleEntry, RenderEvent } from '../../types';

interface VirtualConsoleProps {
  logs: ConsoleEntry[];
  renders: RenderEvent[];
  activeTab: 'console' | 'renders';
  onTabChange: (tab: 'console' | 'renders') => void;
  onClear: () => void;
  showRenderTab: boolean;
}

const LEVEL_STYLES: Record<string, string> = {
  log: 'text-slate-300',
  info: 'text-blue-400',
  warn: 'text-yellow-400',
  error: 'text-red-400',
  render: 'text-purple-400',
};

const LEVEL_PREFIX: Record<string, string> = {
  log: '›',
  info: 'ℹ',
  warn: '⚠',
  error: '✕',
  render: '◉',
};

function formatTime(date: Date) {
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  const s = date.getSeconds().toString().padStart(2, '0');
  const ms = date.getMilliseconds().toString().padStart(3, '0');
  return `${h}:${m}:${s}.${ms}`;
}

export function VirtualConsole({
  logs,
  renders,
  activeTab,
  onTabChange,
  onClear,
  showRenderTab,
}: VirtualConsoleProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [logs, renders, activeTab]);

  return (
    <div className="flex flex-col h-full bg-slate-950 border-t border-slate-800">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-slate-900/50">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onTabChange('console')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              activeTab === 'console'
                ? 'bg-slate-700 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal size={13} />
            Console
            {logs.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-slate-600 text-[10px]">
                {logs.length}
              </span>
            )}
          </button>
          {showRenderTab && (
            <button
              onClick={() => onTabChange('renders')}
              title={RENDER_TRACKING_SNIPPET_HINT}
              aria-label={RENDER_TRACKING_SNIPPET_HINT}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                activeTab === 'renders'
                  ? 'bg-purple-900/50 text-purple-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Paintbrush size={13} />
              Renders
              {renders.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-purple-800 text-[10px]">
                  {renders.length}
                </span>
              )}
            </button>
          )}
        </div>
        <button
          onClick={onClear}
          className="p-1.5 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
          title="Clear console"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3 font-mono text-xs leading-relaxed"
      >
        {activeTab === 'console' ? (
          logs.length === 0 ? (
            <p className="text-slate-600 italic">No output yet. Run your code to see logs here.</p>
          ) : (
            logs.map((entry) => (
              <div key={entry.id} className="flex gap-2 py-0.5 hover:bg-slate-900/50 rounded px-1">
                <span className="text-slate-600 shrink-0">{formatTime(entry.timestamp)}</span>
                <span className={`shrink-0 ${LEVEL_STYLES[entry.level]}`}>
                  {LEVEL_PREFIX[entry.level]}
                </span>
                <span className={`break-all whitespace-pre-wrap ${LEVEL_STYLES[entry.level]}`}>
                  {entry.message}
                </span>
              </div>
            ))
          )
        ) : renders.length === 0 ? (
          <p className="text-slate-600 italic">
            No render events yet. Editor에서 {RENDER_TRACKING_SNIPPET_HINT}
          </p>
        ) : (
          renders.map((event) => (
            <div key={event.id} className="flex gap-2 py-0.5 hover:bg-purple-950/30 rounded px-1">
              <span className="text-slate-600 shrink-0">{formatTime(event.timestamp)}</span>
              <span className="text-purple-400 shrink-0">◉</span>
              <span className="text-purple-300">
                <span className="font-semibold">{event.componentName}</span>
                {event.reason && (
                  <span className="text-purple-500/70 ml-2">{event.reason}</span>
                )}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
