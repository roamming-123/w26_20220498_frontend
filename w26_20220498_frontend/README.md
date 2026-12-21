# Character Archive · 내 캐릭터

Spring Boot API와 통신하는 React CSR 애플리케이션입니다. 로그인한 사용자가 자신의 캐릭터를 조회·등록·수정·삭제할 수 있습니다.

## 기술 스택

- Vite + React + TypeScript (CSR)
- React Router v8
- Axios (Bearer 토큰 요청 인터셉터 / 401 자동 재발급 응답 인터셉터)
- TanStack Query (목록·상세 캐시 및 무효화)
- Zustand (세션 토큰·이메일, `sessionStorage` 지속)
- shadcn/ui + Tailwind CSS (라이트 모드)
- sonner (Toast), lucide-react (아이콘)

## 시작하기

Node.js 22 이상과 pnpm이 필요합니다. 이 프로젝트는 **pnpm만** 사용합니다.

```bash
pnpm install
pnpm dev
```

로컬 API 주소는 `.env.local`에서 설정합니다.

```env
VITE_API_BASE_URL=http://localhost:8080
```

`.env.example`을 참고해 배포 환경 변수를 구성하세요.

## 사용 가능한 스크립트

```bash
pnpm dev       # 개발 서버
pnpm build     # 타입 검사 + 프로덕션 빌드
pnpm preview   # 프로덕션 빌드 미리보기
pnpm lint      # oxlint
```

## 라우트

| 경로 | 화면 | 접근 |
| --- | --- | --- |
| `/login` | 로그인 | 비회원 |
| `/signup` | 회원가입 | 비회원 |
| `/` | 내 캐릭터 목록 | 회원 |
| `/characters/new` | 캐릭터 등록 | 회원 |
| `/characters/:id` | 캐릭터 상세·수정·삭제 | 회원 |

`ProtectedRoute`가 미인증 사용자를 `/login`으로 이동시키며, 로그인 후 원래 요청한 경로로 돌아갑니다.

## API 연동

Base URL: `import.meta.env.VITE_API_BASE_URL`

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| POST | `/api/v1/auth/signup` | 회원가입 |
| POST | `/api/v1/auth/login` | 로그인 (`access_token`, `refresh_token`) |
| POST | `/api/v1/auth/refresh` | 토큰 재발급 (`{ refreshToken }`) |
| POST | `/api/v1/auth/logout` | 로그아웃 |
| GET | `/api/v1/characters` | 내 캐릭터 목록 |
| POST | `/api/v1/characters` | 캐릭터 등록 |
| GET | `/api/v1/characters/{id}` | 캐릭터 상세 |
| PUT | `/api/v1/characters/{id}` | 캐릭터 수정 |
| DELETE | `/api/v1/characters/{id}` | 캐릭터 삭제 |

### 요청/응답 모델

- `CreateCharacterRequest`: `userId`, `name`, `faction?`, `role?`, `description`
- `UpdateCharacterRequest`: `name`, `faction?`, `role?`, `description`
- `CharacterResponse`: `id`, `createdAt`, `userId`, `name`, `faction`, `role`, `description`

프론트엔드는 로그인한 사용자의 `access_token` JWT `sub` 값을 `userId`로 사용해 등록 요청을 보냅니다.

### 인증 처리

- 요청 인터셉터가 `Authorization: Bearer {accessToken}`를 자동 주입합니다.
- `401` 응답 시 refresh 토큰으로 재발급하고, 동시에 실패한 요청들은 하나의 refresh 요청을 공유해 재시도합니다.
- refresh까지 실패하면 인증 상태를 비우고 `/login`으로 강제 이동합니다.
- 로그아웃 시 서버 로그아웃 API 호출 후 Zustand와 TanStack Query 캐시를 모두 초기화합니다.

### Render 콜드 스타트

- Axios `timeout`을 60초로 설정했습니다.
- 첫 요청이 3초 이상 지연되면 서버를 깨우는 중이라는 안내 배너를 표시합니다.

## 배포

### Vercel

1. 프로젝트를 Vercel에 연결합니다.
2. 환경 변수 `VITE_API_BASE_URL`에 Render 백엔드 URL을 등록합니다.
3. `vercel.json`의 SPA rewrite로 새로고침 시 404를 방지합니다.

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

### Render

Render에 Spring Boot 백엔드를 배포한 뒤 해당 URL을 Vercel 환경 변수에 등록합니다. 무료 플랜은 첫 요청 시 콜드 스타트가 발생할 수 있습니다.

## 보안 참고

현재 토큰은 Zustand + `sessionStorage`에 보관합니다. 운영 보안을 강화할 때는 XSS로 토큰이 노출되지 않도록 백엔드의 `HttpOnly` 쿠키 기반 세션으로 전환하는 것을 권장합니다.
