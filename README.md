# ZeroPlay (OmniBox)

브라우저에서 **로컬 환경 설정 없이** React, React Native(Web), JavaScript, Python 코드를 바로 실행해 보는 통합 플레이그라운드. **온라인 PWA**로 설치 가능 (~1–2MB).

---

## 핵심 개념 — Zero Configuration

### 사용자(학습자·개발자) 입장

| 항목 | ZeroPlay |
|------|----------|
| Node.js / Python 설치 | **불필요** |
| `npm install` / `pip install` (사용자 코드용) | **불필요** |
| IDE·터미널 설정 | **불필요** |
| 사용 방법 | 브라우저(또는 PWA 설치) → 코드 입력 → 자동/수동 Run |

**ZeroPlay 앱 자체**는 배포된 URL만 열면 됩니다. 별도 패키지 설치 없이 브라우저에서 바로 사용합니다.

### 작성 중인 코드도 실행 (플레이그라운드 취지)

- 입력 후 **500ms debounce**(Auto Run 켜짐) 또는 `Ctrl+S` / **Run**으로 실행합니다.
- **Auto Run OFF** 시 타이핑만으로는 실행되지 않습니다 (비동기 테스트에 유용). **모드 전환 시에는 1회** 실행됩니다.
- 문법 오류·미완성 코드는 앱이 중단되지 않고 **Virtual Console / 미리보기에 에러**로 표시됩니다.
- 정상 코드는 기대 출력·UI 렌더, 오류 코드는 빨간 에러 메시지로 **성공/실패를 구분**할 수 있습니다.

---

## 모드별 런타임 · 패키지 범위 (중요)

로컬에 패키지를 설치하지 않아도 되는 이유는, ZeroPlay가 **브라우저 안에서** 런타임을 대신 불러오기 때문입니다.  
다만 **모든 npm / pip 패키지**를 쓸 수 있는 것은 아닙니다.

| 모드 | 런타임 제공 방식 | 사용 가능 범위 | 제한 |
|------|------------------|----------------|------|
| **JavaScript** | 샌드박스 iframe + `Function` | 순수 JS, `console` | 외부 npm 패키지(`lodash` 등) **미지원** |
| **React** | iframe + **unpkg CDN** (React, Babel) | JSX 컴포넌트, Hooks | CDN에 있는 React 18 UMD만. 추가 npm 패키지 **미지원** |
| **React Native** | iframe + RN **shim** + unpkg (React, Babel) | `View`, `Text`, `StyleSheet` 등 shim | 실제 RN 네이티브 모듈·npm 패키지 **미지원** |
| **Python** | **jsdelivr Pyodide CDN** | 표준 라이브러리 (`math`, `json` 등) | `numpy`, `pandas` 등은 Pyodide `loadPackage` 필요 — 일반 `pip install`과 **다름** |

### 정리

- ✅ **로컬 환경 세팅 없이** 4모드 코드 실행·학습
- ✅ React / Babel / Pyodide는 **CDN**으로 자동 로드 (사용자 설치 없음)
- ❌ 사용자 코드에서 **임의 npm·pip 패키지** 자유 설치는 **현재 미지원**

> 인터넷 연결: Python·React/RN은 **최초 실행 시 CDN** 필요. JavaScript만 CDN 없이 동작.

---

## Features

- **4 Modes:** React, React Native Web, JavaScript, Python (Pyodide via CDN)
- **Monaco Editor** — syntax highlighting, `localStorage` 자동 저장, **Ctrl+Z / Ctrl+Y** undo·redo
- **Live Preview** — React/RN sandbox iframe
- **Virtual Console** — 타임스탬프 로그 (JS/Python/React)
- **Render Tracker** — `withRenderTracking()` 리렌더 추적 (Renders 탭)
- **에디터 스니펫** — React/RN에서 `wr` + Tab → render tracking 코드 삽입
- **Base64 URL Sharing** — URL hash로 코드 공유
- **Auto Run 토글** — 기본 자동 실행(500ms), 끄면 Run / `Ctrl+S`만 (모드 전환 시 1회 실행)
- **코드 관리** — ZeroPlay 클릭(에디터 비우기), ↺ Reset(예제 복원)
- **localStorage 복구** — 저장된 코드가 깨졌을 때 해당 모드 예제로 자동 fallback
- **단축키 & 기능 안내** — 헤더 `?` 버튼 (첫 방문 시 자동 표시)
- **PWA** — 설치 가능, 배포 크기 ~1–2MB

---

## UI & 단축키

| 동작 | 설명 |
|------|------|
| **ZeroPlay** 클릭 | 현재 모드 에디터 비우기 |
| **↺ Reset** | 현재 모드 예제 코드로 복원 |
| **Share** | 코드가 담긴 URL 클립보드 복사 |
| **Auto Run** | 켜면 500ms debounce 후 자동 실행 |
| **Run** / `Ctrl+S` (`Cmd+S`) | 즉시 실행 |
| **Ctrl+Z** / **Ctrl+Y** | 에디터 되돌리기 / 다시 실행 (Mac: `Ctrl+Shift+Z`) |
| **`wr` + Tab** | Render tracking 코드 삽입 (React / RN) |
| **`?`** | 단축키·기능 안내 모달 |
| **휴지통** (하단) | Console + Renders 로그 한 번에 비우기 |

> Renders 탭은 React/RN 전용. `withRenderTracking`으로 감싼 컴포넌트만 기록됩니다.

---

## 프로젝트 진행 현황

| Phase | 내용 | 상태 |
|-------|------|------|
| 1 | Vite + React + Tailwind + PWA | ✅ |
| 2 | Monaco Editor, 4모드 탭, localStorage | ✅ |
| 3 | JS/Python 실행, Virtual Console | ✅ |
| 4 | React/RN iframe 러너 (Babel, RN shim) | ✅ |
| 5 | Base64 URL 공유, Render Tracker, UI | ✅ |
| — | PWA 아이콘 (`zeroPlay.png`) | ✅ |
| — | Python Pyodide **온라인 CDN** 방식 (배포 ~1–2MB) | ✅ |
| — | ZeroPlay Clear / Reset, `wr` 스니펫, undo, localStorage 복구, `?` 안내 | ✅ |
| **다음** | `npm run build` → `dist/` 배포, 4모드 최종 확인 | 🔜 |

### 아키텍처 결정 (요약)

- **온라인 PWA** 채택 — Pyodide self-host(~13MB) 대신 CDN으로 배포 용량 최소화
- **완전 오프라인**은 현재 목표 아님 (JS만 오프라인 가능, React/RN/Python은 CDN)

---

## 개발자용 — 로컬 실행 (앱 빌드)

> End user는 `npm install` **불필요**. 아래는 **소스에서 개발·빌드**할 때만 해당.

```bash
npm install
npm run dev          # http://localhost:5173
```

### 배포

```bash
npm run build        # dist/ 생성
npm run preview      # 배포본 로컬 검증 (권장)
```

`dist/` 폴더 전체를 Vercel / Netlify / Cloudflare Pages 등에 업로드.

**배포 전 `preview`에서 확인할 것:** 4모드 Run, Python·React CDN 로드, PWA 아이콘·설치, Clear/Reset/undo, `?` 안내.

> `npm run preview`는 **`npm run build` 후** `dist/`를 서빙합니다. 소스 수정 후 preview 전에 build가 필요합니다.

---

## Keyboard Shortcuts

에디터·헤더 동작 요약은 위 **[UI & 단축키](#ui--단축키)** 표를 참고하세요.

- `Ctrl+S` / `Cmd+S` — 즉시 Run
- `Ctrl+Z` — 에디터 되돌리기
- `Ctrl+Y` / `Ctrl+Shift+Z` — 에디터 다시 실행
- `wr` + Tab — render tracking 스니펫 (React / RN)

---

## Tech Stack

- Vite + React + TypeScript
- Tailwind CSS v4
- Monaco Editor (`@monaco-editor/react`)
- @babel/standalone (iframe, via unpkg)
- Pyodide (Python, [jsdelivr CDN](https://cdn.jsdelivr.net/pyodide/))
- vite-plugin-pwa

---

## 문서

- [Python(Pyodide) CDN 검증 가이드](./docs/PYTHON_VERIFICATION.md)
