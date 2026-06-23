import type { Monaco } from '@monaco-editor/react';
import type { IDisposable, IPosition, editor } from 'monaco-editor';

export const RENDER_TRACKING_SNIPPET_HINT = 'wr + Tab — render tracking 추가';

const WR_SNIPPET_INSERT = [
  'const Tracked${1:App} = withRenderTracking(${1:App}, \'${1:App}\');',
  'render(<Tracked${1:App} />);',
].join('\n');

let disposable: IDisposable | null = null;

export function setRenderTrackingSnippet(monaco: Monaco, enabled: boolean) {
  disposable?.dispose();
  disposable = null;

  if (!enabled) return;

  disposable = monaco.languages.registerCompletionItemProvider('javascript', {
    triggerCharacters: [],
    provideCompletionItems: (model: editor.ITextModel, position: IPosition) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      return {
        suggestions: [
          {
            label: 'wr',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: WR_SNIPPET_INSERT,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: RENDER_TRACKING_SNIPPET_HINT,
            detail: 'withRenderTracking + render',
            range,
            sortText: '0_wr',
          },
        ],
      };
    },
  });
}

export function disposeRenderTrackingSnippet() {
  disposable?.dispose();
  disposable = null;
}
