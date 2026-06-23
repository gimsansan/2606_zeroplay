import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';

interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: 'Ctrl+S', desc: '코드 즉시 실행 (Run)' },
  { keys: 'Ctrl+Z', desc: '에디터 되돌리기' },
  { keys: 'Ctrl+Y', desc: '에디터 다시 실행 (Mac: Ctrl+Shift+Z)' },
  { keys: 'ZeroPlay 클릭', desc: '에디터 비우기' },
  { keys: 'Preview Reset', desc: 'React/RN 미리보기 iframe 중단·재시작 (무한루프 등)' },
  { keys: '↺ Reset', desc: '예제 코드로 복원' },
  { keys: 'Share', desc: '코드가 담긴 URL 복사' },
  { keys: 'wr + Tab', desc: 'Render tracking 코드 삽입 (React / RN)' },
  { keys: 'Auto Run', desc: '켜면 500ms 후 자동 실행, 끄면 Run / Ctrl+S만' },
  { keys: 'Keep Logs', desc: '켜면 Run 시 콘솔·렌더 로그 유지, 끄면 Run마다 초기화' },
  { keys: '경계선 드래그', desc: '데스크톱: 에디터↔출력 좌우, Preview↔콘솔 상하 크기 조절' },
] as const;

export function HelpDialog({ open, onClose }: HelpDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-dialog-title"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Keyboard size={18} className="text-cyan-400" />
                <h2 id="help-dialog-title" className="font-semibold text-slate-100">
                  단축키 &amp; 기능
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                aria-label="닫기"
              >
                <X size={18} />
              </button>
            </div>

            <ul className="px-5 py-4 space-y-3 max-h-[70vh] overflow-y-auto">
              {SHORTCUTS.map(({ keys, desc }) => (
                <li key={keys} className="flex items-start gap-3 text-sm">
                  <kbd className="shrink-0 min-w-[7rem] px-2 py-1 rounded-md bg-slate-800 border border-slate-700 text-cyan-300 font-mono text-xs text-center">
                    {keys}
                  </kbd>
                  <span className="text-slate-300 leading-snug pt-0.5">{desc}</span>
                </li>
              ))}
            </ul>

            <div className="px-5 py-3 border-t border-slate-800 text-xs text-slate-500">
              Mac에서는 Ctrl 대신 Cmd가 동작합니다.
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
