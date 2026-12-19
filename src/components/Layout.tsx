import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut, Loader2, Sparkles, UserRound } from 'lucide-react'
import { Link, Outlet, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { logout } from '@/api/authApi'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { getEmailInitial } from '@/lib/format'
import { useAuthStore } from '@/store/useAuthStore'

export function Layout() {
  const email = useAuthStore((state) => state.email)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    setIsLoggingOut(true)

    try {
      await logout()
    } catch {
      // 로그아웃 API가 실패해도 로컬 세션은 정리합니다.
    } finally {
      clearAuth()
      queryClient.clear()
      setIsLoggingOut(false)
      toast.success('로그아웃되었습니다.')
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="relative min-h-svh overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(ellipse_at_top,_oklch(0.94_0.045_295)_0%,_transparent_65%)]"
      />

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25 transition-transform group-hover:-rotate-6">
              <UserRound className="size-5" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-base font-bold tracking-tight">Character Archive</span>
              <span className="mt-1 text-[11px] font-medium text-muted-foreground">
                나의 캐릭터
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2.5 sm:flex">
              <Avatar className="size-8">
                <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
                  {getEmailInitial(email)}
                </AvatarFallback>
              </Avatar>
              <span className="max-w-48 truncate text-sm font-medium text-muted-foreground">
                {email ?? '회원'}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="gap-1.5"
              aria-label="로그아웃"
            >
              {isLoggingOut ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <LogOut className="size-3.5" />
              )}
              <span className="hidden sm:inline">로그아웃</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Outlet />
      </main>

      <footer className="mx-auto flex w-full max-w-6xl items-center justify-center gap-1.5 px-4 pb-8 pt-4 text-xs text-muted-foreground">
        <Sparkles className="size-3.5" />
        캐릭터를 기록하고, 언제든 다시 이어서 관리하세요.
      </footer>
    </div>
  )
}
