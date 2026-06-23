import { useState, useEffect, useCallback, useRef, type RefObject } from 'react';
import { CONSOLE_SPLIT_STORAGE_KEY } from '../constants/modes';

const MIN_PERCENT = 15;
const MAX_PERCENT = 55;
const DEFAULT_PERCENT = 32;

function loadConsolePercent(): number {
  try {
    const raw = localStorage.getItem(CONSOLE_SPLIT_STORAGE_KEY);
    if (raw) {
      const n = Number(raw);
      if (!Number.isNaN(n) && n >= MIN_PERCENT && n <= MAX_PERCENT) return n;
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_PERCENT;
}

function saveConsolePercent(percent: number) {
  try {
    localStorage.setItem(CONSOLE_SPLIT_STORAGE_KEY, String(percent));
  } catch {
    /* ignore */
  }
}

function clampPercent(value: number) {
  return Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, value));
}

export interface ConsoleDragStart {
  clientY: number;
  pointerId: number;
  captureTarget: HTMLElement;
}

function consolePercentFromClientY(
  clientY: number,
  container: HTMLElement,
  handleHeight: number,
): number {
  const rect = container.getBoundingClientRect();
  const consoleHeightPx = rect.bottom - clientY - handleHeight / 2;
  return clampPercent((consoleHeightPx / rect.height) * 100);
}

export function useConsoleSplit(
  containerRef: RefObject<HTMLElement | null>,
  consolePaneRef: RefObject<HTMLElement | null>,
) {
  const [consolePercent, setConsolePercent] = useState(loadConsolePercent);
  const percentRef = useRef(consolePercent);
  percentRef.current = consolePercent;

  const dragSessionRef = useRef<{
    overlay: HTMLDivElement;
    onMove: (e: PointerEvent) => void;
    onEnd: (e: PointerEvent) => void;
    handleHeight: number;
  } | null>(null);

  const applyConsoleHeight = useCallback((percent: number, pane: HTMLElement | null) => {
    if (pane) pane.style.height = `${percent}%`;
  }, []);

  const endDrag = useCallback(
    (clientY: number, handleHeight: number) => {
      const session = dragSessionRef.current;
      const container = containerRef.current;
      if (!session || !container) return;

      dragSessionRef.current = null;

      session.overlay.removeEventListener('pointermove', session.onMove);
      session.overlay.removeEventListener('pointerup', session.onEnd);
      session.overlay.removeEventListener('pointercancel', session.onEnd);
      session.overlay.remove();

      document.body.style.cursor = '';
      document.body.style.userSelect = '';

      const final = consolePercentFromClientY(clientY, container, handleHeight);
      setConsolePercent(final);
      saveConsolePercent(final);
      applyConsoleHeight(final, consolePaneRef.current);
    },
    [applyConsoleHeight, consolePaneRef, containerRef],
  );

  const startDrag = useCallback(
    ({ clientY, pointerId, captureTarget }: ConsoleDragStart) => {
      const container = containerRef.current;
      const consolePane = consolePaneRef.current;
      if (!container || !consolePane || dragSessionRef.current) return;

      const handleHeight = captureTarget.offsetHeight;

      const overlay = document.createElement('div');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.cssText =
        'position:fixed;inset:0;z-index:9999;cursor:row-resize;touch-action:none;';
      document.body.appendChild(overlay);

      try {
        overlay.setPointerCapture(pointerId);
      } catch {
        /* ignore */
      }

      document.body.style.cursor = 'row-resize';
      document.body.style.userSelect = 'none';

      const session = {
        overlay,
        handleHeight,
        onMove: (_e: PointerEvent) => {},
        onEnd: (_e: PointerEvent) => {},
      };

      session.onMove = (e: PointerEvent) => {
        e.preventDefault();
        const percent = consolePercentFromClientY(e.clientY, container, handleHeight);
        applyConsoleHeight(percent, consolePane);
      };

      session.onEnd = (e: PointerEvent) => {
        try {
          overlay.releasePointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
        endDrag(e.clientY, handleHeight);
      };

      dragSessionRef.current = session;
      overlay.addEventListener('pointermove', session.onMove);
      overlay.addEventListener('pointerup', session.onEnd);
      overlay.addEventListener('pointercancel', session.onEnd);

      const initial = consolePercentFromClientY(clientY, container, handleHeight);
      applyConsoleHeight(initial, consolePane);
    },
    [applyConsoleHeight, containerRef, consolePaneRef, endDrag],
  );

  useEffect(
    () => () => {
      const session = dragSessionRef.current;
      if (!session) return;
      session.overlay.remove();
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      dragSessionRef.current = null;
    },
    [],
  );

  return { consolePercent, startConsoleDrag: startDrag };
}
