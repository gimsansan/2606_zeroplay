interface AutoRunToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

export function AutoRunToggle({ enabled, onChange }: AutoRunToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      title={enabled ? 'Auto Run 켜짐 — 타이핑 시 자동 실행' : 'Auto Run 꺼짐 — Run / Ctrl+S 로만 실행'}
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
          ${enabled ? 'bg-cyan-600' : 'bg-slate-600'}
        `}
      >
        <span
          className={`
            absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform
            ${enabled ? 'left-4' : 'left-0.5'}
          `}
        />
      </span>
      <span className="whitespace-nowrap">Auto Run</span>
    </button>
  );
}
