import type { PaneDragStart } from '../../hooks/usePaneSplit';

interface PaneResizeHandleProps {
  onPointerDown: (event: PaneDragStart) => void;
}

export function PaneResizeHandle({ onPointerDown }: PaneResizeHandleProps) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="에디터와 출력 영역 크기 조절"
      className="hidden md:flex w-3 shrink-0 cursor-col-resize items-center justify-center group touch-none select-none"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        onPointerDown({
          clientX: e.clientX,
          pointerId: e.pointerId,
          captureTarget: e.currentTarget,
        });
      }}
    >
      <div className="w-px h-10 rounded-full bg-slate-700 group-hover:bg-cyan-500/50 group-active:bg-cyan-400/70 transition-colors" />
    </div>
  );
}
