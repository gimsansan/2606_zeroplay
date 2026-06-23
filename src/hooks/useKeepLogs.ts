import { useState, useEffect, useCallback } from 'react';
import { KEEP_LOGS_STORAGE_KEY } from '../constants/modes';

function loadKeepLogs(): boolean {
  try {
    const raw = localStorage.getItem(KEEP_LOGS_STORAGE_KEY);
    if (raw === null) return false;
    return raw === 'true';
  } catch {
    return false;
  }
}

export function useKeepLogs() {
  const [keepLogs, setKeepLogsState] = useState(loadKeepLogs);

  useEffect(() => {
    try {
      localStorage.setItem(KEEP_LOGS_STORAGE_KEY, String(keepLogs));
    } catch {
      /* ignore */
    }
  }, [keepLogs]);

  const setKeepLogs = useCallback((value: boolean) => {
    setKeepLogsState(value);
  }, []);

  return { keepLogs, setKeepLogs };
}
