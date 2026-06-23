import type { ConsoleEntry, RenderEvent } from '../types';
import { createLogEntry } from '../utils/console';

export type PreviewMode = 'react' | 'react-native';

export const RN_SHIMMED_APIS = [
  'View',
  'Text',
  'TouchableOpacity',
  'ScrollView',
  'Image',
  'TextInput',
  'StyleSheet',
  'Platform',
  'Pressable',
  'SafeAreaView',
  'ActivityIndicator',
  'FlatList',
] as const;

const RN_UNSUPPORTED_API_PATTERNS: { name: string; pattern: RegExp }[] = [
  { name: 'Animated', pattern: /\bAnimated\b/ },
  { name: 'Dimensions', pattern: /\bDimensions\b/ },
  { name: 'PixelRatio', pattern: /\bPixelRatio\b/ },
  { name: 'Alert', pattern: /\bAlert\b/ },
  { name: 'Linking', pattern: /\bLinking\b/ },
  { name: 'StatusBar', pattern: /\bStatusBar\b/ },
  { name: 'Modal', pattern: /\bModal\b/ },
  { name: 'KeyboardAvoidingView', pattern: /\bKeyboardAvoidingView\b/ },
  { name: 'SectionList', pattern: /\bSectionList\b/ },
  { name: 'Switch', pattern: /\bSwitch\b/ },
  { name: 'Button', pattern: /\bButton\b/ },
  { name: 'Vibration', pattern: /\bVibration\b/ },
  { name: 'AppState', pattern: /\bAppState\b/ },
  { name: 'BackHandler', pattern: /\bBackHandler\b/ },
  { name: 'Share', pattern: /\bShare\b/ },
  { name: 'PermissionsAndroid', pattern: /\bPermissionsAndroid\b/ },
  { name: 'NativeModules', pattern: /\bNativeModules\b/ },
  { name: 'requireNativeComponent', pattern: /\brequireNativeComponent\b/ },
];

export function findUnsupportedRNApis(code: string): string[] {
  return RN_UNSUPPORTED_API_PATTERNS.filter(({ pattern }) => pattern.test(code)).map(
    ({ name }) => name,
  );
}

export const RN_UNSUPPORTED_APIS = RN_UNSUPPORTED_API_PATTERNS.map(({ name }) => name);

function buildReactRunnerHtml(code: string, mode: PreviewMode): string {
  const escaped = JSON.stringify(code);
  const isRN = mode === 'react-native';

  const rnShims = isRN
    ? `
  const View = ({ style, children, ...props }) =>
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', ...style }, ...props }, children);
  const Text = ({ style, children, ...props }) =>
    React.createElement('span', { style, ...props }, children);
  const TouchableOpacity = ({ style, onPress, children, ...props }) =>
    React.createElement('button', {
      style: { border: 'none', cursor: 'pointer', background: 'transparent', ...style },
      onClick: onPress, ...props
    }, children);
  const ScrollView = ({ style, children, ...props }) =>
    React.createElement('div', { style: { overflow: 'auto', ...style }, ...props }, children);
  const Image = ({ style, source, ...props }) =>
    React.createElement('img', { style, src: source?.uri, ...props });
  const TextInput = ({ style, value, onChangeText, placeholder, ...props }) =>
    React.createElement('input', {
      style, value, placeholder,
      onChange: (e) => onChangeText?.(e.target.value), ...props
    });
  const StyleSheet = { create: (styles) => styles };
  const Platform = { OS: 'web', select: (obj) => obj.web ?? obj.default };
  const Pressable = TouchableOpacity;
  const SafeAreaView = View;
  const ActivityIndicator = ({ style }) =>
    React.createElement('div', { style: { width: 24, height: 24, border: '3px solid #334155', borderTopColor: '#60a5fa', borderRadius: '50%', animation: 'spin 0.8s linear infinite', ...style } });
  const FlatList = ({ data, renderItem, keyExtractor, style }) =>
    React.createElement('div', { style },
      (data || []).map((item, i) => renderItem({ item, index: i, key: keyExtractor?.(item, i) ?? i }))
    );
`
    : '';

  const rnParams = isRN
    ? ", 'View', 'Text', 'TouchableOpacity', 'ScrollView', 'Image', 'TextInput', 'StyleSheet', 'Platform', 'Pressable', 'SafeAreaView', 'ActivityIndicator', 'FlatList'"
    : '';

  const rnArgs = isRN
    ? ', View, Text, TouchableOpacity, ScrollView, Image, TextInput, StyleSheet, Platform, Pressable, SafeAreaView, ActivityIndicator, FlatList'
    : '';

  const rnGuardScript = isRN
    ? `
  function checkUnsupportedRN(code) {
    const patterns = ${JSON.stringify(RN_UNSUPPORTED_API_PATTERNS.map(({ name, pattern }) => [name, pattern.source]))};
    const found = patterns.filter(([name, source]) => new RegExp(source).test(code)).map(([name]) => name);
    if (found.length) {
      throw new Error(
        'ZeroPlay RN web shim does not support: ' + found.join(', ') +
        '. Supported: ${RN_SHIMMED_APIS.join(', ')}'
      );
    }
  }
  checkUnsupportedRN(userCode);
`
    : '';

  return `<!DOCTYPE html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"><\/script>
<script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"><\/script>
<script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #e2e8f0; min-height: 100vh; }
  #root { min-height: 100vh; }
  .error-overlay { background: #7f1d1d; color: #fecaca; padding: 16px; font-family: monospace; white-space: pre-wrap; font-size: 13px; border-radius: 8px; margin: 16px; }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>
</head><body>
<div id="root"></div>
<script>
(function() {
  const userCode = ${escaped};
  const renderCountMap = {};

  function send(level, args) {
    parent.postMessage({
      type: 'console', level,
      message: args.map(a => {
        if (a === undefined) return 'undefined';
        if (a === null) return 'null';
        if (typeof a === 'string') return a;
        if (a instanceof Error) return a.name + ': ' + a.message;
        try { return JSON.stringify(a); } catch { return String(a); }
      }).join(' ')
    }, '*');
  }

  function sendRender(name, reason) {
    parent.postMessage({ type: 'render', componentName: name, reason: reason || '' }, '*');
  }

  console.log = (...a) => send('log', a);
  console.warn = (...a) => send('warn', a);
  console.error = (...a) => send('error', a);

  const { useState, useEffect, useCallback, useMemo, useRef, memo, createElement, Fragment } = React;

  function withRenderTracking(fn, name) {
    const componentName = name || fn.displayName || fn.name || 'Anonymous';
    function Tracked(props) {
      renderCountMap[componentName] = (renderCountMap[componentName] || 0) + 1;
      sendRender(componentName, 'render #' + renderCountMap[componentName]);
      return fn(props);
    }
    Tracked.displayName = componentName;
    return Tracked;
  }

  class PreviewErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(error) {
      return { hasError: true, error };
    }
    componentDidCatch(error) {
      parent.postMessage({ type: 'error', message: error.message || String(error) }, '*');
    }
    render() {
      if (this.state.hasError) {
        const msg = this.state.error?.message || String(this.state.error);
        return createElement('div', { className: 'error-overlay' }, msg);
      }
      return this.props.children;
    }
  }

  ${rnShims}

  const render = (element) => {
    const rootEl = document.getElementById('root');
    if (!rootEl._reactRoot) {
      rootEl._reactRoot = ReactDOM.createRoot(rootEl);
    }
    rootEl._reactRoot.render(
      createElement(PreviewErrorBoundary, null, element)
    );
    parent.postMessage({ type: 'done' }, '*');
  };

  try {
    ${rnGuardScript}
    const transformed = Babel.transform(userCode, {
      presets: [['react', { runtime: 'classic', pragma: 'createElement', pragmaFrag: 'Fragment' }]],
      filename: 'playground.jsx',
      sourceType: 'script',
    }).code;
    const fnBody = transformed + '\\n//# sourceURL=playground.jsx';
    const run = new Function(
      'React', 'ReactDOM', 'useState', 'useEffect', 'useCallback', 'useMemo', 'useRef', 'memo', 'createElement', 'Fragment', 'render', 'withRenderTracking'${rnParams},
      fnBody
    );
    run(
      React, ReactDOM, useState, useEffect, useCallback, useMemo, useRef, memo, createElement, Fragment, render, withRenderTracking${rnArgs}
    );
  } catch (e) {
    document.getElementById('root').innerHTML =
      '<div class="error-overlay">' + (e.message || String(e)) + '</div>';
    parent.postMessage({ type: 'error', message: e.message || String(e) }, '*');
  }
})();
<\/script>
</body></html>`;
}

export function parsePreviewMessage(
  event: MessageEvent,
): ConsoleEntry | RenderEvent | { type: 'done' } | { type: 'error'; message: string } | null {
  const data = event.data;
  if (!data?.type) return null;

  if (data.type === 'console') {
    return createLogEntry(data.level, data.message);
  }
  if (data.type === 'render') {
    return {
      id: `render-${Date.now()}-${Math.random()}`,
      componentName: data.componentName,
      timestamp: new Date(),
      reason: data.reason,
    };
  }
  if (data.type === 'done') return { type: 'done' };
  if (data.type === 'error') return { type: 'error', message: data.message };
  return null;
}

export function buildPreviewSrcDoc(code: string, mode: PreviewMode): string {
  return buildReactRunnerHtml(code, mode);
}
