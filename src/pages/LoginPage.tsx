import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Eye, EyeOff, Loader2, LogIn } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { login } from '@/api/authApi'
import { AuthShell } from '@/components/AuthShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SESSION_EXPIRED_KEY } from '@/lib/constants'
import { getApiErrorMessage } from '@/lib/error'
import { useAuthStore } from '@/store/useAuthStore'

interface LoginLocationState {
  from?: string
  email?: string
}

export function LoginPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const setSession = useAuthStore((state) => state.setSession)
  const locationState = (location.state ?? null) as LoginLocationState | null

  const [email, setEmail] = useState(locationState?.email ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_EXPIRED_KEY) === '1') {
      sessionStorage.removeItem(SESSION_EXPIRED_KEY)
      toast.error('로그인 세션이 만료되었습니다. 다시 로그인해 주세요.')
    }
  }, [])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('올바른 이메일 주소를 입력해 주세요.')
      return
    }

    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.')
      return
    }

    setIsSubmitting(true)

    try {
      const tokens = await login({
        email: email.trim(),
        password,
      })

      if (!tokens.access_token || !tokens.refresh_token) {
        throw new Error('로그인 응답에 필요한 토큰이 없습니다.')
      }

      setSession(tokens, email.trim())
      queryClient.clear()
      toast.success('로그인되었습니다.', {
        description: '내 캐릭터 목록으로 이동합니다.',
      })
      navigate(locationState?.from || '/', { replace: true })
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, '로그인에 실패했습니다. 다시 시도해 주세요.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell>
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Welcome back
        </p>
        <h1 className="text-3xl font-bold tracking-tight">다시 만나서 반가워요</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          나만의 캐릭터 목록을 이어서 관리해 보세요.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
          >
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">이메일</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            autoComplete="email"
            autoFocus
            className="h-10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">비밀번호</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="6자 이상 입력해 주세요"
              autoComplete="current-password"
              className="h-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
              className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" size="lg" className="h-10 w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <LogIn className="size-4" />
          )}
          {isSubmitting ? '로그인 중...' : '로그인'}
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
        <span>아직 계정이 없으신가요?</span>
        <Link
          to="/signup"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          회원가입
        </Link>
      </div>
    </AuthShell>
  )
}
