import { useEffect, useRef, useCallback } from 'react';
import type { PlaygroundMode } from '../types';
import { DEFAULT_CODE } from '../constants/defaultCode';

interface UrlPayload {
  m: PlaygroundMode;
  c: string;
}

const VALID_MODES: PlaygroundMode[] = ['react', 'react-native', 'javascript', 'python'];

function encodeState(mode: PlaygroundMode, code: string): string {
  const payload: UrlPayload = { m: mode, c: code };
  const json = JSON.stringify(payload);
  return btoa(unescape(encodeURIComponent(json)));
}

function decodeState(hash: string): { mode: PlaygroundMode; code: string } | null {
  try {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    if (!raw.startsWith('s=')) return null;
    const encoded = raw.slice(2);
    const json = decodeURIComponent(escape(atob(encoded)));
    const payload = JSON.parse(json) as UrlPayload;
    if (!VALID_MODES.includes(payload.m)) return null;
    return { mode: payload.m, code: payload.c };
  } catch {
    return null;
  }
}

export function useUrlState(
  mode: PlaygroundMode,
  code: string,
  onLoad: (mode: PlaygroundMode, code: string) => void,
) {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const decoded = decodeState(window.location.hash);
    if (decoded) {
      onLoad(decoded.mode, decoded.code);
    }
  }, [onLoad]);

  const shareUrl = useCallback(() => {
    const encoded = encodeState(mode, code);
    const url = `${window.location.origin}${window.location.pathname}#s=${encoded}`;
    return url;
  }, [mode, code]);

  const updateUrl = useCallback(() => {
    const encoded = encodeState(mode, code);
    window.history.replaceState(null, '', `#s=${encoded}`);
  }, [mode, code]);

  return { shareUrl, updateUrl };
}

export function buildShareUrl(mode: PlaygroundMode, code: string): string {
  const encoded = encodeState(mode, code);
  return `${window.location.origin}${window.location.pathname}#s=${encoded}`;
}

export { DEFAULT_CODE };
