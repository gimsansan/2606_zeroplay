import { useState, useEffect, useCallback, useRef, type RefObject } from 'react';
import { PANE_SPLIT_STORAGE_KEY } from '../constants/modes';

const MIN_PERCENT = 25;
const MAX_PERCENT = 75;
const DEFAULT_PERCENT = 50;

function loadSplitPercent(): number {
  try {
    const raw = localStorage.getItem(PANE_SPLIT_STORAGE_KEY);
    if (raw) {
      const n = Number(raw);
      if (!Number.isNaN(n) && n >= MIN_PERCENT && n <= MAX_PERCENT) return n;
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_PERCENT;
}

function saveSplitPercent(percent: number) {
  try {
    localStorage.setItem(PANE_SPLIT_STORAGE_KEY, String(percent));
  } catch {
    /* ignore */
  }
}

function clampPercent(value: number) {
  return Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, value));
}

export interface PaneDragStart {
  clientX: number;
  pointerId: number;
  captureTarget: HTMLElement;
}

function editorPercentFromClientX(clientX: number, container: HTMLElement): number {
  const rect = container.getBoundingClientRect();
  const editorWidthPx = clientX - rect.left;
  return clampPercent((editorWidthPx / rect.width) * 100);
}

export function usePaneSplit(
  containerRef: RefObject<HTMLElement | null>,
  editorPaneRef: RefObject<HTMLElement | null>,
) {
  const [editorPercent, setEditorPercent] = useState(loadSplitPercent);
  const percentRef = useRef(editorPercent);
  percentRef.current = editorPercent;

  const dragSessionRef = useRef<{
    overlay: HTMLDivElement;
    onMove: (e: PointerEvent) => void;
    onEnd: (e: PointerEvent) => void;
  } | null>(null);

  const applyEditorWidth = useCallback((percent: number, pane: HTMLElement | null) => {
    if (pane) pane.style.width = `${percent}%`;
  }, []);

  const endDrag = useCallback(
    (clientX: number) => {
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

      const final = editorPercentFromClientX(clientX, container);
      setEditorPercent(final);
      saveSplitPercent(final);
      applyEditorWidth(final, editorPaneRef.current);
    },
    [applyEditorWidth, containerRef, editorPaneRef],
  );

  const startDrag = useCallback(
    ({ clientX, pointerId }: PaneDragStart) => {
      const container = containerRef.current;
      const editorPane = editorPaneRef.current;
      if (!container || !editorPane || dragSessionRef.current) return;

      const overlay = document.createElement('div');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.cssText =
        'position:fixed;inset:0;z-index:9999;cursor:col-resize;touch-action:none;';
      document.body.appendChild(overlay);

      try {
        overlay.setPointerCapture(pointerId);
      } catch {
        /* ignore */
      }

      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      const session = {
        overlay,
        onMove: (_e: PointerEvent) => {},
        onEnd: (_e: PointerEvent) => {},
      };

      session.onMove = (e: PointerEvent) => {
        e.preventDefault();
        const percent = editorPercentFromClientX(e.clientX, container);
        applyEditorWidth(percent, editorPane);
      };

      session.onEnd = (e: PointerEvent) => {
        try {
          overlay.releasePointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
        endDrag(e.clientX);
      };

      dragSessionRef.current = session;
      overlay.addEventListener('pointermove', session.onMove);
      overlay.addEventListener('pointerup', session.onEnd);
      overlay.addEventListener('pointercancel', session.onEnd);

      const initial = editorPercentFromClientX(clientX, container);
      applyEditorWidth(initial, editorPane);
    },
    [applyEditorWidth, containerRef, editorPaneRef, endDrag],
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

  return { editorPercent, startDrag };
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const handler = () => setMatches(mq.matches);
    mq.addEventListener('change', handler);
    setMatches(mq.matches);
    return () => mq.removeEventListener('change', handler);
  }, [query]);

  return matches;
}
