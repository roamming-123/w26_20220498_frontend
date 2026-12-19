import { Navigate, Outlet, useLocation } from 'react-router'

import { useAuthStore } from '@/store/useAuthStore'

/**
 * 로그인한 사용자만 접근할 수 있는 라우트 가드.
 * - accessToken이 없으면 /login으로 리다이렉트한다.
 * - 로그인 후 원래 페이지로 돌아갈 수 있도록 현재 경로(pathname + search)를 state.from에 담아 전달한다.
 * - 인증된 경우 자식 라우트를 <Outlet />으로 렌더링한다.
 */
export function ProtectedRoute() {
  const accessToken = useAuthStore((state) => state.accessToken)
  const location = useLocation()

  if (!accessToken) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  return <Outlet />
}

/**
 * 비로그인(게스트) 사용자만 접근할 수 있는 라우트 가드.
 * - 이미 로그인된 사용자가 /login, /signup 등에 접근하면 홈(/)으로 리다이렉트한다.
 * - 미인증 상태인 경우 자식 라우트를 <Outlet />으로 렌더링한다.
 */
export function GuestRoute() {
  const accessToken = useAuthStore((state) => state.accessToken)

  if (accessToken) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
