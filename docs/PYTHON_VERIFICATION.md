# ZeroPlay Python(Pyodide) — 온라인 PWA 방식

> Python 모드는 **jsdelivr CDN**에서 Pyodide를 로드합니다.  
> 배포 용량을 ~1–2MB로 유지하기 위한 **온라인 PWA** 구성입니다.

---

## 1. 한 줄 요약

- **Python 실행:** 인터넷 연결 필요 (최초 Pyodide CDN 다운로드)
- **배포 크기:** `dist/` 약 **1–2MB** (Pyodide ~13MB 미포함)
- **PWA:** 앱 설치·UI 오프라인 가능, **Python은 온라인 시 사용**

---

## 2. CDN 구조

```
브라우저
  └─ Python 탭 / Run
       └─ https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js
            └─ WASM·stdlib 등 추가 파일 (CDN)
```

### 관련 코드

```ts
// src/constants/modes.ts
export const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';

// src/engines/pythonRunner.ts
script.src = `${PYODIDE_CDN}pyodide.js`;
await loadPyodideFn({ indexURL: PYODIDE_CDN });
```

### PWA Service Worker

`vite.config.ts`에서 CDN Pyodide를 **CacheFirst**로 캐시합니다.  
→ **한 번 성공 실행 후** 같은 브라우저에서는 재방문 시 캐시 사용 가능 (완전 오프라인 보장은 아님).

---

## 3. 검증 절차

### 사전 준비

```bash
npm install
npm run build
npm run preview
```

URL: **http://localhost:4173/**

### Step 1 — Python 탭 + Run

1. `[ Python ]` 탭 선택
2. **Run** 또는 `Ctrl+S`

### Step 2 — Console 확인

```
ℹ Pyodide CDN 로딩 중...
ℹ Pyodide 준비 완료. 실행 중...
› Hello from ZeroPlay Python!
› Doubled: [2, 4, 6, 8, 10]
› Fibonacci(10): 55
› Pi: 3.1416
```

### Step 3 — Network 확인

DevTools → Network → `pyodide` 필터

| 요청 | 기대 |
|------|------|
| `cdn.jsdelivr.net/pyodide/...` | ✅ 200 |
| `/pyodide/...` (로컬) | ❌ 없어야 함 |

### Step 4 — 배포 크기 확인

```powershell
(Get-ChildItem dist -Recurse | Measure-Object -Property Length -Sum).Sum / 1MB
# 약 1~2 MB (pyodide 폴더 없음)
```

---

## 4. 모드별 온라인 의존성

| 모드 | CDN | 오프라인 |
|------|-----|----------|
| JavaScript | 없음 | ✅ |
| Python | jsdelivr Pyodide | ❌ (캐시 후 일부 가능) |
| React / RN | unpkg React, Babel | ❌ |

---

## 5. 트러블슈팅

### `Pyodide CDN 로드 실패 — 인터넷 연결을 확인하세요.`

- 네트워크 연결 확인
- jsdelivr 차단/방화벽 확인
- VPN·회사망 CDN 차단 여부 확인

### Python 탭인데 출력 없음

- Run / `Ctrl+S` 실행 여부
- Virtual Console 탭 선택 여부

---

## 6. Self-host 방식과 비교 (참고)

| | 온라인 PWA (현재) | Self-host (이전) |
|---|------------------|------------------|
| 배포 크기 | ~1–2MB | ~15MB |
| Python 첫 실행 | CDN 필요 | 동일 origin |
| 설정 | 단순 | copy-pyodide 필요 |

완전 오프라인 Python이 필요하면 Self-host 방식으로 되돌릴 수 있습니다.
