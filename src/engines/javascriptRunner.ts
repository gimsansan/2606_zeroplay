import type { ConsoleEntry } from '../types';
import { createLogEntry } from '../utils/console';

export function buildJsRunnerHtml(code: string): string {
  const escaped = JSON.stringify(code);
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"></head><body>
<script>
(function() {
  const userCode = ${escaped};

  function send(level, args) {
    parent.postMessage({
      type: 'console',
      level,
      message: args.map(a => {
        if (a === undefined) return 'undefined';
        if (a === null) return 'null';
        if (typeof a === 'string') return a;
        if (typeof a === 'number' || typeof a === 'boolean') return String(a);
        if (a instanceof Error) return a.name + ': ' + a.message;
        try { return JSON.stringify(a, null, 2); } catch { return String(a); }
      }).join(' ')
    }, '*');
  }

  const orig = { log: console.log, warn: console.warn, error: console.error, info: console.info };
  console.log = (...a) => { orig.log(...a); send('log', a); };
  console.warn = (...a) => { orig.warn(...a); send('warn', a); };
  console.error = (...a) => { orig.error(...a); send('error', a); };
  console.info = (...a) => { orig.info(...a); send('info', a); };

  try {
    const fn = new Function(userCode);
    const result = fn();
    if (result !== undefined) {
      send('log', [result]);
    }
    parent.postMessage({ type: 'done' }, '*');
  } catch (e) {
    send('error', [e.message || String(e)]);
    parent.postMessage({ type: 'error', message: e.message }, '*');
  }
})();
<\/script>
</body></html>`;
}

export function parseConsoleMessage(event: MessageEvent): ConsoleEntry | null {
  if (event.data?.type !== 'console') return null;
  const level = event.data.level as ConsoleEntry['level'];
  return createLogEntry(level, event.data.message);
}

export function executeJavaScript(
  code: string,
  onLog: (entry: ConsoleEntry) => void,
  onDone: () => void,
  onError: (msg: string) => void,
): () => void {
  const iframe = document.createElement('iframe');
  iframe.sandbox.add('allow-scripts');
  iframe.style.display = 'none';
  document.body.appendChild(iframe);

  const handler = (event: MessageEvent) => {
    if (event.source !== iframe.contentWindow) return;
    const entry = parseConsoleMessage(event);
    if (entry) onLog(entry);
    if (event.data?.type === 'done') onDone();
    if (event.data?.type === 'error') onError(event.data.message);
  };

  window.addEventListener('message', handler);
  iframe.srcdoc = buildJsRunnerHtml(code);

  return () => {
    window.removeEventListener('message', handler);
    iframe.remove();
  };
}
