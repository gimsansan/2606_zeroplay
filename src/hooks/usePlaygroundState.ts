import { useState, useEffect, useCallback } from 'react';
import type { PlaygroundMode } from '../types';
import { DEFAULT_CODE } from '../constants/defaultCode';
import { STORAGE_KEY } from '../constants/modes';
import { sanitizeCodes } from '../utils/validateCode';

interface PersistedState {
  mode: PlaygroundMode;
  codes: Record<PlaygroundMode, string>;
}

const VALID_MODES: PlaygroundMode[] = ['react', 'react-native', 'javascript', 'python'];

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      const mode = VALID_MODES.includes(parsed.mode) ? parsed.mode : 'react';
      const codes = sanitizeCodes({ ...DEFAULT_CODE, ...parsed.codes });
      return { mode, codes };
    }
  } catch {
    /* ignore */
  }
  return { mode: 'react', codes: { ...DEFAULT_CODE } };
}

function saveState(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export function usePlaygroundState() {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const setMode = useCallback((mode: PlaygroundMode) => {
    setState((s) => ({ ...s, mode }));
  }, []);

  const setCode = useCallback((code: string) => {
    setState((s) => ({
      ...s,
      codes: { ...s.codes, [s.mode]: code },
    }));
  }, []);

  const resetCode = useCallback(() => {
    setState((s) => ({
      ...s,
      codes: { ...s.codes, [s.mode]: DEFAULT_CODE[s.mode] },
    }));
  }, []);

  const clearCode = useCallback(() => {
    setState((s) => ({
      ...s,
      codes: { ...s.codes, [s.mode]: '' },
    }));
  }, []);

  const setCodeForMode = useCallback((targetMode: PlaygroundMode, targetCode: string) => {
    setState((s) => ({
      ...s,
      mode: targetMode,
      codes: { ...s.codes, [targetMode]: targetCode },
    }));
  }, []);

  return {
    mode: state.mode,
    code: state.codes[state.mode],
    codes: state.codes,
    setMode,
    setCode,
    resetCode,
    clearCode,
    setCodeForMode,
  };
}
