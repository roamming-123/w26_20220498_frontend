# React 캐릭터 관리 앱 (Character Archive) PRD

## 1. 프로젝트 개요 및 기술 스택
* **목표**: Spring Boot 백엔드 API(`/api/v1/...`)와 통신하여 로그인한 사용자의 캐릭터 목록을 관리(조회, 등록, 수정, 삭제)하고, 상세 화면에서 캐릭터 검색으로 이어지는 CSR 웹 애플리케이션 구축
* **패키지 매니저 규칙 (필수)**: 모든 패키지 설치, CLI 실행, 빌드 스크립트는 반드시 **`pnpm`** 및 **`pnpm dlx`**만 사용한다. (`npm`, `npx`, `yarn` 사용 금지)

| 영역 | 기술 스택 | 비고 |
| :--- | :--- | :--- |
| **패키지 매니저** | `pnpm`, `pnpm dlx` | `pnpm install`, `pnpm add`, `pnpm dlx shadcn@latest add ...` |
| **빌드 / 렌더링** | Vite + React (TypeScript) | 순수 **CSR (Client-Side Rendering)** 아키텍처 |
| **라우팅** | React Router v8 (`react-router`) | `ProtectedRoute` / `GuestRoute` 적용 |
| **HTTP 클라이언트** | Axios (`axios`) | 요청(`Bearer` 토큰)/응답(`401` 자동 재발급) 인터셉터 |
| **서버 상태 관리** | TanStack Query (`@tanstack/react-query`) | 캐릭터 목록·상세 캐싱, 등록·수정·삭제 후 캐시 무효화 |
| **클라이언트 상태** | Zustand (`zustand`) | 인증 토큰(`accessToken`, `refreshToken`) 및 이메일 관리 (`sessionStorage` persist) |
| **UI 컴포넌트** | shadcn/ui + Tailwind CSS | 라이트 모드 기본 단일 테마, `sonner` 토스트, `lucide-react` 아이콘 |
| **배포 환경** | Vercel (프론트) / Render (백엔드) | `vercel.json` SPA 리라이트, `VITE_API_BASE_URL` 환경 변수 분리 |

---

## 2. 화면 구성 (Routes)
* 미인증 사용자가 보호된 경로(`/`, `/characters/*`)에 접근하면 `/login`으로 리다이렉트한다.
* 로그인 후에는 원래 요청한 경로(`location.state.from`)로 복귀한다.
* 이미 인증된 사용자가 `/login`, `/signup`에 접근하면 `/`로 리다이렉트한다.

| 경로 | 화면명 | 접근 권한 | 주요 기능 |
| :--- | :--- | :--- | :--- |
| `/login` | 로그인 | 비회원(Guest) | 이메일/비밀번호 로그인, 세션 만료 안내 토스트, 회원가입 이동 |
| `/signup` | 회원가입 | 비회원(Guest) | 이메일/비밀번호(6자 이상) 회원가입 후 로그인 이동 |
| `/` | 내 캐릭터 목록 | 회원 전용 | 내 캐릭터 카드 목록 조회, 새 캐릭터 등록 버튼, 로그아웃 |
| `/characters/new` | 캐릭터 등록 | 회원 전용 | 이름/소속/역할/설명 입력 및 등록 |
| `/characters/:id` | 캐릭터 상세 / 수정 | 회원 전용 | 상세 정보 확인, 캐릭터 검색, 수정 모드 전환, 삭제 |

---

## 3. 핵심 유즈케이스 (Use Cases)

### UC-01. 회원가입 및 로그인
* **액터**: 미인증 사용자
* **기본 흐름**:
  1. 사용자가 `/signup`에서 이메일과 비밀번호(6자 이상)를 입력하고 제출하면 `POST /api/v1/auth/signup`을 호출한다.
  2. 가입 성공 시 성공 토스트를 표시하고, 입력한 이메일을 state로 전달하며 `/login`으로 이동한다.
  3. `/login`에서 로그인하면 `POST /api/v1/auth/login`을 호출하고, 응답의 `access_token`, `refresh_token`과 이메일을 Zustand `useAuthStore`에 저장한다.
  4. 로그인 성공 시 TanStack Query 캐시를 초기화하고 `/`(또는 원래 요청 경로)로 이동한다.
* **예외 흐름**:
  * 이메일 형식 오류, 비밀번호 6자 미만 등 유효성 실패 시 폼 내 에러 메시지를 표시한다.
  * `400`/`401` 등 API 오류 시 에러 메시지를 표시한다.
  * 로그인 응답에 토큰이 없으면 에러로 처리한다.

### UC-02. 토큰 자동 재발급 및 로그아웃
* **액터**: 인증된 사용자
* **기본 흐름**:
  1. 모든 인증 API 요청 시 Axios 요청 인터셉터가 `Authorization: Bearer {accessToken}` 헤더를 자동 주입한다.
  2. API 응답이 `401 Unauthorized`이면 응답 인터셉터가 `POST /api/v1/auth/refresh`에 `{ refreshToken }`을 보내 재발급을 요청하고, 갱신된 토큰으로 원래 요청을 1회 재시도한다.
  3. 동시 401 요청은 하나의 refresh 요청을 공유한다(중복 refresh 방지).
  4. 사용자가 헤더의 로그아웃 버튼을 클릭하면 `POST /api/v1/auth/logout`을 호출한 뒤, 로컬 인증 상태와 TanStack Query 캐시를 초기화하고 `/login`으로 이동한다.
* **예외 흐름**:
  * refresh 실패 시 인증 상태를 비우고 `sessionStorage`에 세션 만료 플래그를 기록한 뒤 `/login`으로 강제 이동한다.
  * `/login` 진입 시 세션 만료 플래그가 있으면 "로그인 세션이 만료되었습니다" 토스트를 표시한다.
  * 로그아웃 API가 실패해도 로컬 세션/캐시는 정리한다.

### UC-03. 캐릭터 전체 목록 조회
* **액터**: 인증된 사용자
* **기본 흐름**:
  1. `/` 진입 시 TanStack Query(`useQuery`)와 Axios(`GET /api/v1/characters`)로 내 캐릭터 목록을 불러온다.
  2. 로딩 중에는 `Skeleton` 카드(6개)를 표시한다.
  3. 카드 목록에 캐릭터 이름, 역할(없으면 "역할 미정"), 소속 배지(있을 때), 설명 미리보기를 렌더링한다.
  4. 목록 상단에 총 캐릭터 수를 표시한다.
* **예외 흐름**:
  * 등록된 캐릭터가 없으면 빈 상태 안내와 "첫 캐릭터 등록하기" 버튼을 표시한다.
  * 조회 실패 시 에러 메시지와 "다시 시도" 버튼을 표시한다.

### UC-04. 새 캐릭터 등록
* **액터**: 인증된 사용자
* **기본 흐름**:
  1. `/characters/new`에서 `name`(필수), `faction`(선택), `role`(선택), `description`(필수)을 입력한다.
  2. 제출 시 `useMutation`으로 `POST /api/v1/characters`를 호출한다.
  3. 프론트는 로그인 토큰(`access_token`)의 JWT `sub` 값을 `userId`로 추출해 요청 본문에 포함한다.
  4. 성공 시 `['characters']` 쿼리 캐시를 무효화하고 `/`로 이동하며 성공 토스트를 표시한다.
* **예외 흐름**:
  * 이름/설명이 비어 있으면 필드별 유효성 에러를 표시한다.
  * 토큰에서 `userId(sub)`를 확인할 수 없으면 저장을 중단하고 재로그인을 안내한다.
  * API 오류 시 폼 상단에 에러 메시지를 표시한다.

### UC-05. 캐릭터 상세 조회, 캐릭터 검색, 수정 및 삭제
* **액터**: 인증된 사용자
* **기본 흐름**:
  1. `/characters/:id` 진입 시 `useQuery`로 `GET /api/v1/characters/{id}`를 호출해 상세 정보를 조회한다.
  2. 상세 화면에 이름, 소속(없으면 "소속 미정"), 역할(없으면 "역할 미정"), 등록일, 설명을 표시한다.
  3. **캐릭터 검색**: "캐릭터 검색" 버튼 클릭 시 `https://www.google.com/search?q=${encodeURIComponent(`${character.name} 캐릭터`)}`를 새 탭(`target="_blank"`, `rel="noreferrer"`)으로 연다.
  4. **수정**: 수정 버튼 클릭 시 동일 페이지에서 편집 폼으로 전환된다. 저장 시 `PUT /api/v1/characters/{id}`를 호출하고, 성공하면 캐릭터 캐시를 무효화한 뒤 상세 화면으로 돌아간다.
  5. **삭제**: 삭제 버튼 클릭 시 `AlertDialog`로 재확인한 뒤 `DELETE /api/v1/characters/{id}`를 호출한다. 성공 시 상세 캐시를 제거하고 목록 캐시를 무효화한 후 `/`로 이동한다.
* **예외 흐름**:
  * 상세 조회 실패 시 에러 메시지와 "다시 시도"/"목록으로" 버튼을 표시한다.
  * 수정/삭제 실패 시 에러 토스트 또는 폼 에러를 표시한다.

---

## 4. 백엔드 API 및 TypeScript 모델 명세
* **Base URL**: `import.meta.env.VITE_API_BASE_URL` (로컬: `http://localhost:8080`, 운영: Render URL)

```typescript
export interface AuthRequest {
  email: string;
  password: string; // 최소 6자 이상
}

export interface SupabaseTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface CharacterResponse {
  id: string;        // uuid
  createdAt: string; // ISO date-time
  userId: string;    // uuid
  name: string;
  faction: string | null;
  role: string | null;
  description: string;
}

export interface CreateCharacterRequest {
  userId: string;         // JWT access_token의 sub
  name: string;           // 필수, minLength: 1
  faction?: string | null; // 선택
  role?: string | null;    // 선택
  description: string;    // 필수, minLength: 1
}

export interface UpdateCharacterRequest {
  name: string;           // 필수, minLength: 1
  faction?: string | null; // 선택
  role?: string | null;    // 선택
  description: string;    // 필수, minLength: 1
}
```

| 메서드 | 경로 | 설명 |
| :--- | :--- | :--- |
| POST | `/api/v1/auth/signup` | 회원가입 |
| POST | `/api/v1/auth/login` | 로그인 (`access_token`, `refresh_token` 발급) |
| POST | `/api/v1/auth/refresh` | 토큰 재발급 (`{ refreshToken }`) |
| POST | `/api/v1/auth/logout` | 로그아웃 |
| GET | `/api/v1/characters` | 내 캐릭터 목록 조회 |
| POST | `/api/v1/characters` | 캐릭터 등록 (`userId` 포함) |
| GET | `/api/v1/characters/{id}` | 캐릭터 상세 조회 |
| PUT | `/api/v1/characters/{id}` | 캐릭터 수정 |
| DELETE | `/api/v1/characters/{id}` | 캐릭터 삭제 |

---

## 5. 권장 디렉터리 구조

```text
├── vercel.json                  # Vercel SPA 새로고침 404 방지 설정
├── .env.example                 # VITE_API_BASE_URL 템플릿
├── .env.local                   # 로컬 환경 변수 (Git 제외)
└── src/
    ├── api/
    │   ├── axiosInstance.ts     # Axios 인스턴스, Bearer 주입, 401 refresh 재시도, warmup 배너 트리거
    │   ├── authApi.ts           # login, signup, logout
    │   └── CharacterApi.ts      # getCharacters, getCharacter, createCharacter, updateCharacter, deleteCharacter
    ├── components/
    │   ├── ui/                  # shadcn/ui 컴포넌트
    │   ├── AuthShell.tsx        # 로그인/회원가입 공통 레이아웃
    │   ├── CharacterForm.tsx    # 등록/수정 공통 폼
    │   ├── Layout.tsx           # 상단 헤더(로고, 사용자 이메일, 로그아웃)
    │   ├── ProtectedRoute.tsx   # ProtectedRoute / GuestRoute
    │   └── WarmupBanner.tsx     # 콜드 스타트 안내 배너
    ├── hooks/
    │   └── useCharacters.ts     # TanStack Query useQuery / useMutation 훅
    ├── lib/
    │   ├── constants.ts         # 세션 만료 키 등 공통 상수
    │   ├── error.ts             # API 에러 메시지 정규화
    │   ├── format.ts            # 날짜/이메일 표시 포맷
    │   └── jwt.ts               # access_token에서 userId(sub) 추출
    ├── pages/
    │   ├── LoginPage.tsx
    │   ├── SignupPage.tsx
    │   ├── CharacterListPage.tsx
    │   ├── CharacterCreatePage.tsx
    │   └── CharacterDetailPage.tsx   # 상세 보기 + 캐릭터 검색 + 수정/삭제
    ├── store/
    │   ├── useAuthStore.ts      # Zustand 인증 상태(sessionStorage persist)
    │   └── useUiStore.ts        # warmup 배너 표시 상태
    ├── types/
    │   └── api.ts               # API 요청/응답 TypeScript 인터페이스
    ├── App.tsx                  # QueryClientProvider 및 React Router 라우트 설정
    └── main.tsx
```

---

## 6. 배포 및 환경 설정 (Vercel + Render)

1. **환경 변수 (`VITE_API_BASE_URL`)**
   * 로컬 `.env.local`: `VITE_API_BASE_URL=http://localhost:8080`
   * Vercel 환경 변수: Render 배포 서버 URL (`https://<서비스명>.onrender.com`) 등록
2. **Vercel SPA 라우팅 (`vercel.json`)**
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/" }
     ]
   }
   ```
3. **Render 무료 플랜 콜드 스타트(Cold Start) 대응**
   * `axiosInstance`의 `timeout`을 `60000`(60초)으로 설정한다.
   * 첫 요청이 3초 이상 지연될 경우 "백엔드 서버를 깨우는 중입니다..." 안내 배너를 표시한다.
4. **보안 참고 사항**
   * 현재 구현은 Zustand + `sessionStorage`(`character-archive-auth`)로 토큰을 관리한다.
   * 운영 보안 고도화 시 XSS 방어를 위해 백엔드 `HttpOnly` 쿠키 방식으로 전환을 권장한다.
   * 캐릭터 등록 시 프론트는 JWT `sub`를 `userId`로 사용한다. 백엔드는 인증 토큰의 사용자 식별자와 요청 `userId`의 일치 여부를 서버 측에서 검증하는 것이 안전하다.
