import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Square,
  Share2,
  RotateCcw,
  Download,
  Code2,
  Monitor,
  Loader2,
  Check,
  CircleHelp,
} from 'lucide-react';
import { ModeSelector } from './components/Layout/ModeSelector';
import { AutoRunToggle } from './components/Layout/AutoRunToggle';
import { KeepLogsToggle } from './components/Layout/KeepLogsToggle';
import { HelpDialog } from './components/Layout/HelpDialog';
import { PaneResizeHandle } from './components/Layout/PaneResizeHandle';
import { ConsoleResizeHandle } from './components/Layout/ConsoleResizeHandle';
import { CodeEditor } from './components/Editor/CodeEditor';
import { PreviewFrame } from './components/Output/PreviewFrame';
import { VirtualConsole } from './components/Output/VirtualConsole';
import { usePlaygroundState } from './hooks/usePlaygroundState';
import { useUrlState } from './hooks/useUrlState';
import { useDebouncedCallback } from './hooks/useDebouncedExecution';
import { useAutoRun } from './hooks/useAutoRun';
import { useKeepLogs } from './hooks/useKeepLogs';
import { usePaneSplit, useMediaQuery } from './hooks/usePaneSplit';
import { useConsoleSplit } from './hooks/useConsoleSplit';
import { executeJavaScript } from './engines/javascriptRunner';
import { executePython, preloadPyodide } from './engines/pythonRunner';
import { MODE_MAP, HELP_SEEN_STORAGE_KEY } from './constants/modes';
import type { ConsoleEntry, PlaygroundMode, RenderEvent } from './types';
import { createLogEntry } from './utils/console';

type MobileView = 'editor' | 'output';

export default function App() {
  const { mode, code, setMode, setCode, resetCode, clearCode, setCodeForMode } = usePlaygroundState();
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [renders, setRenders] = useState<RenderEvent[]>([]);
  const [consoleTab, setConsoleTab] = useState<'console' | 'renders'>('console');
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>('editor');
  const [copied, setCopied] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const runIdRef = useRef(0);
  const prevModeRef = useRef<PlaygroundMode | null>(null);
  const codeEffectReadyRef = useRef(false);
  const mainSplitRef = useRef<HTMLDivElement>(null);
  const editorPaneRef = useRef<HTMLDivElement>(null);
  const previewSplitRef = useRef<HTMLDivElement>(null);
  const consolePaneRef = useRef<HTMLDivElement>(null);

  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { editorPercent, startDrag } = usePaneSplit(mainSplitRef, editorPaneRef);
  const { consolePercent, startConsoleDrag } = useConsoleSplit(previewSplitRef, consolePaneRef);

  const { autoRun, setAutoRun } = useAutoRun();
  const { keepLogs, setKeepLogs } = useKeepLogs();

  const modeConfig = MODE_MAP[mode];
  const showPreview = modeConfig.showPreview;

  useEffect(() => {
    if (mode === 'python') preloadPyodide();
  }, [mode]);

  const handleUrlLoad = useCallback(
    (loadedMode: PlaygroundMode, loadedCode: string) => {
      setCodeForMode(loadedMode, loadedCode);
    },
    [setCodeForMode],
  );

  const { shareUrl, updateUrl } = useUrlState(mode, code, handleUrlLoad);

  const addLog = useCallback((entry: ConsoleEntry) => {
    setLogs((prev) => [...prev, entry]);
  }, []);

  const addRender = useCallback((event: RenderEvent) => {
    setRenders((prev) => [...prev, event]);
  }, []);

  const clearOutput = useCallback(() => {
    setLogs([]);
    setRenders([]);
  }, []);

  const runCode = useCallback(async () => {
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }

    const runId = ++runIdRef.current;
    setIsRunning(true);
    if (!keepLogs) clearOutput();
    updateUrl();

    const onDone = () => {
      if (runId === runIdRef.current) setIsRunning(false);
    };
    const onError = (msg: string) => {
      addLog(createLogEntry('error', msg));
      if (runId === runIdRef.current) setIsRunning(false);
    };

    if (mode === 'javascript') {
      cleanupRef.current = executeJavaScript(code, addLog, onDone, onError);
    } else if (mode === 'python') {
      await executePython(code, addLog, onDone, onError);
    } else {
      setRefreshKey((k) => k + 1);
    }
  }, [mode, code, addLog, clearOutput, keepLogs, updateUrl]);

  const { debounced: debouncedRun, flush: flushRun } = useDebouncedCallback(runCode);

  // 모드 전환(및 최초 로드) 시 즉시 1회 실행
  useEffect(() => {
    if (prevModeRef.current !== mode) {
      prevModeRef.current = mode;
      flushRun();
    }
  }, [mode, flushRun]);

  // Auto Run 켜짐: 코드 변경 시 debounce 실행
  useEffect(() => {
    if (!codeEffectReadyRef.current) {
      codeEffectReadyRef.current = true;
      return;
    }
    if (autoRun) {
      debouncedRun();
    }
  }, [code, autoRun, debouncedRun]);

  useEffect(() => {
    try {
      if (localStorage.getItem(HELP_SEEN_STORAGE_KEY) !== 'true') {
        setHelpOpen(true);
        localStorage.setItem(HELP_SEEN_STORAGE_KEY, 'true');
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const handler = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        flushRun();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [flushRun]);

  const handleShare = async () => {
    const url = shareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this URL:', url);
    }
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    }
  };

  const handlePreviewReset = useCallback(() => {
    setRefreshKey((k) => k + 1);
    setIsRunning(false);
  }, []);

  const handlePreviewDone = useCallback(() => setIsRunning(false), []);
  const handlePreviewError = useCallback(
    (msg: string) => {
      addLog(createLogEntry('error', msg));
      setIsRunning(false);
    },
    [addLog],
  );

  return (
    <div className="flex flex-col h-dvh bg-slate-950 text-slate-100 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 px-4 py-3 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={clearCode}
            className="flex items-center gap-2 shrink-0 rounded-lg hover:opacity-90 transition-opacity"
            title="Clear editor"
            aria-label="Clear editor"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <Code2 size={18} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight hidden sm:block">
              Zero<span className="text-cyan-400">Play</span>
            </span>
          </button>
          <div className="h-6 w-px bg-slate-700 hidden md:block" />
          <ModeSelector activeMode={mode} onModeChange={setMode} />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {deferredPrompt && (
            <button
              onClick={handleInstall}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              <Download size={14} />
              Install
            </button>
          )}
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="단축키 & 기능"
            aria-label="단축키 및 기능 안내"
          >
            <CircleHelp size={16} />
          </button>
          <button
            onClick={resetCode}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Reset to example"
            aria-label="Reset to example"
          >
            <RotateCcw size={16} />
          </button>
          <button
            onClick={handleShare}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Share URL"
          >
            {copied ? <Check size={16} className="text-green-400" /> : <Share2 size={16} />}
          </button>
          <AutoRunToggle enabled={autoRun} onChange={setAutoRun} />
          <KeepLogsToggle enabled={keepLogs} onChange={setKeepLogs} />
          <button
            onClick={() => flushRun()}
            disabled={isRunning}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all
              ${modeConfig.accentBg} ${modeConfig.accent} border ${modeConfig.accentBorder}
              hover:brightness-110 disabled:opacity-50`}
          >
            {isRunning ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
            <span className="hidden sm:inline">Run</span>
            <kbd className="hidden md:inline text-[10px] px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-400 font-mono">
              Ctrl+S
            </kbd>
          </button>
        </div>
      </header>

      {/* Mobile tab switcher */}
      <div className="flex md:hidden border-b border-slate-800 shrink-0">
        <button
          onClick={() => setMobileView('editor')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors ${
            mobileView === 'editor' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400'
          }`}
        >
          <Code2 size={16} /> Editor
        </button>
        <button
          onClick={() => setMobileView('output')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors ${
            mobileView === 'output' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400'
          }`}
        >
          <Monitor size={16} /> {showPreview ? 'Preview' : 'Console'}
        </button>
      </div>

      {/* Main content */}
      <div ref={mainSplitRef} className="flex flex-1 min-h-0">
        {/* Editor pane */}
        <div
          ref={editorPaneRef}
          className={`${
            mobileView === 'editor' ? 'flex' : 'hidden'
          } md:flex flex-col min-h-0 shrink-0 w-full md:w-auto`}
          style={isDesktop ? { width: `${editorPercent}%` } : undefined}
        >
          <div className="px-3 py-1.5 text-xs text-slate-500 border-b border-slate-800/50 bg-slate-900/30 flex items-center gap-2">
            <Code2 size={12} />
            Editor
            <span className={`ml-auto ${modeConfig.accent}`}>{modeConfig.label}</span>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor mode={mode} code={code} onChange={setCode} />
          </div>
        </div>

        <PaneResizeHandle onPointerDown={startDrag} />

        {/* Output pane */}
        <div
          className={`${
            mobileView === 'output' ? 'flex' : 'hidden'
          } md:flex flex-col flex-1 min-w-0 min-h-0`}
        >
          <AnimatePresence mode="wait">
            {showPreview ? (
              <motion.div
                key="preview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col flex-1 min-h-0"
              >
                <div className="px-3 py-1.5 text-xs text-slate-500 border-b border-slate-800/50 bg-slate-900/30 flex items-center gap-2">
                  <Monitor size={12} />
                  Live Preview
                  <button
                    type="button"
                    onClick={handlePreviewReset}
                    className="ml-auto flex items-center gap-1.5 px-2 py-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                    title="미리보기 중단·재시작 (iframe 리셋)"
                    aria-label="Preview reset"
                  >
                    <Square size={12} />
                    <span>Reset</span>
                  </button>
                </div>
                <div ref={previewSplitRef} className="flex flex-col flex-1 min-h-0">
                  <div className="flex-1 min-h-0 relative">
                    <PreviewFrame
                      code={code}
                      mode={mode as 'react' | 'react-native'}
                      refreshKey={refreshKey}
                      onLog={addLog}
                      onRender={addRender}
                      onError={handlePreviewError}
                      onDone={handlePreviewDone}
                    />
                  </div>
                  <ConsoleResizeHandle onPointerDown={startConsoleDrag} />
                  <div
                    ref={consolePaneRef}
                    className={`shrink-0 min-h-0 ${isDesktop ? '' : 'h-48'}`}
                    style={isDesktop ? { height: `${consolePercent}%` } : undefined}
                  >
                    <VirtualConsole
                      logs={logs}
                      renders={renders}
                      activeTab={consoleTab}
                      onTabChange={setConsoleTab}
                      onClear={clearOutput}
                      showRenderTab
                    />
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="console-only"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col flex-1 min-h-0"
              >
                <div className="px-3 py-1.5 text-xs text-slate-500 border-b border-slate-800/50 bg-slate-900/30 flex items-center gap-2">
                  <Monitor size={12} />
                  Virtual Console
                </div>
                <div className="flex-1 min-h-0">
                  <VirtualConsole
                    logs={logs}
                    renders={renders}
                    activeTab={consoleTab}
                    onTabChange={setConsoleTab}
                    onClear={clearOutput}
                    showRenderTab={false}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}
