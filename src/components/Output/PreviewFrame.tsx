import { useEffect, useRef } from 'react';
import { buildPreviewSrcDoc, parsePreviewMessage } from '../../engines/reactRunner';
import type { PreviewMode } from '../../engines/reactRunner';
import type { ConsoleEntry, RenderEvent } from '../../types';

interface PreviewFrameProps {
  code: string;
  mode: PreviewMode;
  refreshKey: number;
  onLog: (entry: ConsoleEntry) => void;
  onRender: (event: RenderEvent) => void;
  onError: (msg: string) => void;
  onDone: () => void;
}

export function PreviewFrame({
  code,
  mode,
  refreshKey,
  onLog,
  onRender,
  onError,
  onDone,
}: PreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const handler = (event: MessageEvent) => {
      if (event.source !== iframe.contentWindow) return;
      const parsed = parsePreviewMessage(event);
      if (!parsed) return;

      if ('id' in parsed && 'level' in parsed) {
        onLog(parsed);
      } else if ('id' in parsed && 'componentName' in parsed) {
        onRender(parsed);
      } else if ('type' in parsed) {
        if (parsed.type === 'done') onDone();
        if (parsed.type === 'error') onError(parsed.message);
      }
    };

    window.addEventListener('message', handler);
    iframe.srcdoc = buildPreviewSrcDoc(code, mode);

    return () => window.removeEventListener('message', handler);
  }, [code, mode, refreshKey, onLog, onRender, onError, onDone]);

  return (
    <iframe
      key={refreshKey}
      ref={iframeRef}
      sandbox="allow-scripts allow-same-origin"
      className="w-full h-full border-0 bg-slate-900"
      title="Preview"
    />
  );
}
