import { motion } from 'framer-motion';
import { MODES } from '../../constants/modes';
import type { PlaygroundMode } from '../../types';

interface ModeSelectorProps {
  activeMode: PlaygroundMode;
  onModeChange: (mode: PlaygroundMode) => void;
}

export function ModeSelector({ activeMode, onModeChange }: ModeSelectorProps) {
  return (
    <nav className="flex items-center gap-1 overflow-x-auto">
      {MODES.map((mode) => {
        const isActive = activeMode === mode.id;
        return (
          <button
            key={mode.id}
            onClick={() => onModeChange(mode.id)}
            className={`
              relative px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap
              ${isActive ? `${mode.accent} ${mode.accentBg}` : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}
            `}
          >
            {isActive && (
              <motion.div
                layoutId="mode-indicator"
                className={`absolute inset-0 rounded-lg border ${mode.accentBorder}`}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">[{mode.label}]</span>
          </button>
        );
      })}
    </nav>
  );
}
