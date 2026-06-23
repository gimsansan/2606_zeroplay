import { useState } from 'react';
import { ChevronDown, TriangleAlert } from 'lucide-react';
import { RN_UNSUPPORTED_APIS, findUnsupportedRNApis } from '../../engines/reactRunner';

interface RnShimNoticeProps {
  code: string;
}

export function RnShimNotice({ code }: RnShimNoticeProps) {
  const [expanded, setExpanded] = useState(false);
  const detected = findUnsupportedRNApis(code);

  return (
    <div className="shrink-0 border-b border-slate-800/50 bg-slate-900/30 px-3 py-1.5 text-xs leading-relaxed">
      {detected.length > 0 && (
        <div
          className="flex items-start gap-1.5 mb-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-amber-200/95"
          role="status"
        >
          <TriangleAlert size={13} className="shrink-0 mt-0.5" aria-hidden />
          <p>
            <span className="font-medium">코드에 미지원 API:</span> {detected.join(', ')}
            <span className="block mt-0.5 text-amber-200/70">
              ZeroPlay 한계로 실행되지 않습니다 — 코드 오류가 아닐 수 있습니다.
            </span>
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex items-center gap-1 text-slate-500 hover:text-slate-300 transition-colors"
        aria-expanded={expanded}
      >
        <ChevronDown
          size={12}
          className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
        {expanded ? '미지원 API 목록 접기' : '미지원 API 목록'}
      </button>

      {expanded && (
        <p className="mt-1.5 text-slate-500 font-mono text-[11px] leading-snug">
          {RN_UNSUPPORTED_APIS.join(', ')}
        </p>
      )}
    </div>
  );
}
