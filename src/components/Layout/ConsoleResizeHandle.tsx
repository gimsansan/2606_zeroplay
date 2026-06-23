import type { ConsoleDragStart } from '../../hooks/useConsoleSplit';

interface ConsoleResizeHandleProps {
  onPointerDown: (event: ConsoleDragStart) => void;
}

export function ConsoleResizeHandle({ onPointerDown }: ConsoleResizeHandleProps) {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      aria-label="미리보기와 콘솔 높이 조절"
      className="hidden md:flex h-3 shrink-0 cursor-row-resize items-center justify-center group touch-none select-none"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        onPointerDown({
          clientY: e.clientY,
          pointerId: e.pointerId,
          captureTarget: e.currentTarget,
        });
      }}
    >
      <div className="h-px w-10 rounded-full bg-slate-700 group-hover:bg-cyan-500/50 group-active:bg-cyan-400/70 transition-colors" />
    </div>
  );
}
