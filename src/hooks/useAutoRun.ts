import { useState, useEffect, useCallback } from 'react';
import { AUTO_RUN_STORAGE_KEY } from '../constants/modes';

function loadAutoRun(): boolean {
  try {
    const raw = localStorage.getItem(AUTO_RUN_STORAGE_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function useAutoRun() {
  const [autoRun, setAutoRunState] = useState(loadAutoRun);

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_RUN_STORAGE_KEY, String(autoRun));
    } catch {
      /* ignore */
    }
  }, [autoRun]);

  const setAutoRun = useCallback((value: boolean) => {
    setAutoRunState(value);
  }, []);

  const toggleAutoRun = useCallback(() => {
    setAutoRunState((v) => !v);
  }, []);

  return { autoRun, setAutoRun, toggleAutoRun };
}
