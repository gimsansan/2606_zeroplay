interface KeepLogsToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

export function KeepLogsToggle({ enabled, onChange }: KeepLogsToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      title={
        enabled
          ? 'Keep Logs 켜짐 — Run 시 콘솔·렌더 로그 유지'
          : 'Keep Logs 꺼짐 — Run 시 콘솔·렌더 로그 초기화'
      }
      className={`
        hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors border
        ${
          enabled
            ? 'bg-slate-800 border-slate-600 text-slate-200'
            : 'bg-slate-900 border-slate-700 text-slate-400'
        }
      `}
    >
      <span
        className={`
          relative w-8 h-4 rounded-full transition-colors shrink-0
          ${enabled ? 'bg-amber-600' : 'bg-slate-600'}
        `}
      >
        <span
          className={`
            absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform
            ${enabled ? 'left-4' : 'left-0.5'}
          `}
        />
      </span>
      <span className="whitespace-nowrap">Keep Logs</span>
    </button>
  );
}
