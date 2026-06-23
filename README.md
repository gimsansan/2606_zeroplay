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
| **React Native** | iframe + RN **web shim** + unpkg (React, Babel) | 아래 [RN shim API](#react-native-모드--shim-범위)만 | `Animated`, `Modal` 등 **미지원** (실제 RN Web과 다름) |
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
- **Live Preview** — React/RN sandbox iframe, **Error Boundary**(런타임 렌더 에러 복구), **Preview Reset**(실행 중단·Run 스피너 해제)
- **RN 에디터 안내** — 미지원 API 목록(접기/펼치기), 코드에 미지원 API 감지 시 경고 (코드 오류와 구분)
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
| **Preview Reset** (Live Preview 헤더) | React/RN 미리보기 iframe 중단·재시작, Run 스피너 해제 (무한루프·멈춤 시) |
| **미지원 API 목록** (RN 에디터 상단) | ZeroPlay RN에서 허용하지 않는 API만 접기/펼치기로 참고 |
| **Share** | 코드가 담긴 URL 클립보드 복사 |
| **Auto Run** | 켜면 500ms debounce 후 자동 실행 |
| **Keep Logs** | 켜면 Run 시 콘솔·렌더 로그 유지, 끄면 Run마다 초기화 |
| **Run** / `Ctrl+S` (`Cmd+S`) | 즉시 실행 |
| **Ctrl+Z** / **Ctrl+Y** | 에디터 되돌리기 / 다시 실행 (Mac: `Ctrl+Shift+Z`) |
| **`wr` + Tab** | Render tracking 코드 삽입 (React / RN) |
| **`?`** | 단축키·기능 안내 모달 |
| **휴지통** (하단) | Console + Renders 로그 한 번에 비우기 |

> Renders 탭은 React/RN 전용. `withRenderTracking`으로 감싼 컴포넌트만 기록됩니다.

---

## React / React Native 가이드

React·RN 모드는 **별도 앱을 종료할 필요 없이** 미리보기 iframe 안에서 코드를 실행합니다.  
에러·멈춤이 나도 ZeroPlay 에디터는 그대로 사용할 수 있습니다.

### 에러가 났을 때

| 상황 | 어디에 표시되나 | 대처 |
|------|----------------|------|
| 문법·Babel 변환 오류 | 미리보기 빨간 overlay + Virtual Console | 코드 수정 후 Run |
| **렌더 중** 런타임 오류 | Error Boundary overlay + Console | 코드 수정 후 Run |
| `useEffect` 무한루프·미리보기 멈춤 | UI가 반응 없을 수 있음 | **Preview Reset** 클릭 |
| RN 미지원 API 사용 | overlay + Console + **에디터 노란 경고** | shim API로 바꾸거나 React 모드 사용 |

### Error Boundary (에러 복구)

- `render(...)` 로 올린 컴포넌트 트리를 감쌉니다.
- **렌더 단계**에서 터진 에러를 잡아, 탭 전체 crash 대신 미리보기에 메시지를 보여 줍니다.
- Babel 변환·최초 실행 오류는 기존처럼 `try/catch`로 처리합니다.
- **잡지 못하는 것:** `useEffect` / 이벤트 핸들러 안의 무한루프 → Preview Reset 사용.

### Preview Reset (실행 중단)

- Live Preview 헤더의 **Reset** 버튼.
- iframe을 **완전히 재마운트**해 실행 중인 스크립트·무한루프를 끊습니다.
- **Run 스피너도 함께 해제**합니다 (`isRunning` 초기화).
- 에디터 코드는 그대로, **Run** 또는 Auto Run으로 다시 실행하면 됩니다.
- ↺ Reset(예제 복원)과 다릅니다 — Preview Reset은 **실행만** 중단·재시작합니다.

### Run 스피너 · 멈춤 복구 순서

React/RN에서 Run을 누르면 헤더 Run 버튼에 스피너가 돕니다. iframe이 `{ type: 'done' }` 또는 `{ type: 'error' }`를 보내면 **자동으로** 멈춥니다.

| 경우 | 스피너 | 대처 |
|------|--------|------|
| 정상 실행·에러·Error Boundary | 자동 멈춤 | 코드 수정 후 Run |
| `useEffect` 무한루프 등 (첫 `render()` 후) | 보통 자동 멈춤 (미리보기만 멈춤) | **Preview Reset** |
| CDN 로드 실패·`render()` 전 hang (메시지 없음) | **계속 돔** | **Preview Reset** (스피너 해제 + iframe 재시작) |
| Preview Reset으로도 해결 안 됨 (드묾) | — | **탭 닫기 / PWA 재시작** (최후 수단) |

> 에디터 코드는 **`localStorage`에 자동 저장**됩니다. 탭을 닫았다 다시 열어도 **코드는 대부분 그대로** 남아 있어, 재시작 후 바로 이어서 작업할 수 있습니다.

---

## React Native 모드 — shim 범위

ZeroPlay RN은 **Expo / react-native-web이 아닙니다.**  
브라우저에서 `View`·`Text` 등을 `div`·`span`으로 바꿔 주는 **경량 web shim**입니다.

### ZeroPlay RN shim — 지원 API

`View`, `Text`, `TouchableOpacity`, `ScrollView`, `Image`, `TextInput`,  
`StyleSheet`, `Platform`, `Pressable`, `SafeAreaView`, `ActivityIndicator`, `FlatList`

### 에디터 — RN 미지원 API 안내

RN 모드 에디터 상단에 **미지원 API 목록** 토글이 있습니다.

- **접힘:** `미지원 API 목록` 한 줄만 표시 (에디터 공간 최소화)
- **펼침:** ZeroPlay RN에서 허용하지 않는 API만 나열
- **코드에 `Animated`, `Modal` 등 포함 시:** 노란 경고 — *「ZeroPlay 한계 — 코드 오류가 아닐 수 있음」*

실제 RN Web(Expo)에서는 동작하는 API가 ZeroPlay shim에서 막힌 경우, **사용자 코드가 틀린 것이 아닐 수 있음**을 구분하기 위한 UI입니다.

### ZeroPlay RN — 미지원 (실행 전 차단)

코드에 아래 이름이 있으면 Run 전에 에러로 막고, **지원 API 목록**을 함께 안내합니다.

`Animated`, `Dimensions`, `Modal`, `PixelRatio`, `Alert`, `Linking`, `StatusBar`,  
`KeyboardAvoidingView`, `SectionList`, `Switch`, `Button`, `Vibration`, `AppState`,  
`BackHandler`, `Share`, `PermissionsAndroid`, `NativeModules`, `requireNativeComponent`

### 실제 RN Web 앱과 비교

| API | ZeroPlay RN shim | 실제 RN Web (Expo / react-native-web) |
|-----|------------------|----------------------------------------|
| `View`, `Text`, … (shim 목록) | ✅ 웹 요소로 렌더 | ✅ |
| `Animated` | ❌ 미지원 | ✅ (CSS/transform, 네이티브와 100% 동일하진 않음) |
| `Dimensions` | ❌ 미지원 | ✅ |
| `Modal` | ❌ 미지원 | ✅ (웹 오버레이) |
| 네이티브 모듈·임의 npm 패키지 | ❌ | 프로젝트 설정에 따름 |

> RN 학습·UI 레이아웃 연습용으로 shim을 쓰고, `Animated`·`Modal` 등은 **실제 RN Web 프로젝트**에서 확인하는 것을 권장합니다.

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
| — | React/RN Error Boundary, Preview Reset, RN 미지원 API 가드 | ✅ |
| — | RN 에디터 미지원 API 안내 (접기/펼치기 + 코드 감지 경고) | ✅ |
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

**배포 전 `preview`에서 확인할 것:** 4모드 Run, Python·React CDN 로드, PWA 아이콘·설치, Clear/Reset/undo, React/RN Preview Reset·Error Boundary·Run 스피너, RN 에디터 미지원 API 안내, `?` 안내.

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
