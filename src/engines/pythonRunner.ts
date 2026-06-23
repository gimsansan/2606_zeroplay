import type { ConsoleEntry } from '../types';
import { createLogEntry } from '../utils/console';
import { PYODIDE_CDN } from '../constants/modes';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PyodideInstance = any;

let pyodidePromise: Promise<PyodideInstance> | null = null;

async function loadPyodide(): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;

  pyodidePromise = (async () => {
    await new Promise<void>((resolve, reject) => {
      if (document.querySelector('script[data-pyodide]')) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = `${PYODIDE_CDN}pyodide.js`;
      script.dataset.pyodide = 'true';
      script.onload = () => resolve();
      script.onerror = () =>
        reject(new Error('Pyodide CDN 로드 실패 — 인터넷 연결을 확인하세요.'));
      document.head.appendChild(script);
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const loadPyodideFn = (window as any).loadPyodide;
    if (!loadPyodideFn) throw new Error('Pyodide loader not found');

    return loadPyodideFn({ indexURL: PYODIDE_CDN });
  })();

  pyodidePromise.catch(() => {
    pyodidePromise = null;
  });

  return pyodidePromise;
}

/** Python 탭 진입 시 CDN에서 Pyodide 미리 로드 */
export function preloadPyodide(): void {
  if (!pyodidePromise) void loadPyodide();
}

export async function executePython(
  code: string,
  onLog: (entry: ConsoleEntry) => void,
  onDone: () => void,
  onError: (msg: string) => void,
): Promise<void> {
  try {
    onLog(createLogEntry('info', 'Pyodide CDN 로딩 중...'));
    const pyodide = await loadPyodide();
    onLog(createLogEntry('info', 'Pyodide 준비 완료. 실행 중...'));

    await pyodide.runPythonAsync(`
import sys
from io import StringIO
sys.stdout = StringIO()
sys.stderr = StringIO()
`);

    try {
      await pyodide.runPythonAsync(code);
    } catch (execErr) {
      const errMsg = execErr instanceof Error ? execErr.message : String(execErr);
      onError(errMsg);
      onLog(createLogEntry('error', errMsg));
      return;
    }

    const stdout = await pyodide.runPythonAsync('sys.stdout.getvalue()');
    const stderr = await pyodide.runPythonAsync('sys.stderr.getvalue()');

    if (stdout) {
      stdout.split('\n').filter(Boolean).forEach((line: string) => {
        onLog(createLogEntry('log', line));
      });
    }
    if (stderr) {
      stderr.split('\n').filter(Boolean).forEach((line: string) => {
        onLog(createLogEntry('error', line));
      });
    }

    onDone();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    onError(msg);
    onLog(createLogEntry('error', msg));
  }
}
