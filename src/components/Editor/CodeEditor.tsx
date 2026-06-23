import { useCallback, useEffect, useRef } from 'react';
import Editor, { type Monaco } from '@monaco-editor/react';
import type { editor } from 'monaco-editor';
import { MODE_MAP } from '../../constants/modes';
import type { PlaygroundMode } from '../../types';
import {
  disposeRenderTrackingSnippet,
  setRenderTrackingSnippet,
} from './registerRenderTrackingSnippet';
import { RnShimNotice } from './RnShimNotice';

interface CodeEditorProps {
  mode: PlaygroundMode;
  code: string;
  onChange: (code: string) => void;
}

function isPreviewMode(mode: PlaygroundMode) {
  return mode === 'react' || mode === 'react-native';
}

export function CodeEditor({ mode, code, onChange }: CodeEditorProps) {
  const config = MODE_MAP[mode];
  const monacoRef = useRef<Monaco | null>(null);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const syncSnippet = useCallback((targetMode: PlaygroundMode) => {
    if (!monacoRef.current) return;
    setRenderTrackingSnippet(monacoRef.current, isPreviewMode(targetMode));
  }, []);

  const handleMount = useCallback(
    (ed: editor.IStandaloneCodeEditor, monaco: Monaco) => {
      editorRef.current = ed;
      monacoRef.current = monaco;
      syncSnippet(mode);
    },
    [mode, syncSnippet],
  );

  // External updates only (reset, clear, URL load) — skip when editor already matches
  useEffect(() => {
    const ed = editorRef.current;
    if (!ed) return;
    const current = ed.getValue();
    if (current !== code) {
      ed.setValue(code);
    }
  }, [code]);

  useEffect(() => {
    syncSnippet(mode);
  }, [mode, syncSnippet]);

  useEffect(() => () => disposeRenderTrackingSnippet(), []);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {mode === 'react-native' && <RnShimNotice code={code} />}
      <div className="flex-1 min-h-0">
        <Editor
          path={`zeroplay-${mode}`}
          height="100%"
          language={config.language}
          theme="vs-dark"
          defaultValue={code}
          onChange={(value) => onChange(value ?? '')}
          onMount={handleMount}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            tabSize: 2,
            automaticLayout: true,
            padding: { top: 12 },
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            renderLineHighlight: 'all',
            snippetSuggestions: 'top',
          }}
        />
      </div>
    </div>
  );
}
