import { useState } from 'react'
import { CircleAlert, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { signup } from '@/api/authApi'
import { AuthShell } from '@/components/AuthShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getApiErrorMessage } from '@/lib/error'

export function SignupPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const normalizedEmail = email.trim()

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('올바른 이메일 주소를 입력해 주세요.')
      return
    }

    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.')
      return
    }

    setIsSubmitting(true)

    try {
      await signup({
        email: normalizedEmail,
        password,
      })

      toast.success('회원가입이 완료되었습니다.', {
        description: '로그인하고 캐릭터를 등록해 보세요.',
      })
      navigate('/login', {
        replace: true,
        state: { email: normalizedEmail },
      })
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, '회원가입에 실패했습니다. 다시 시도해 주세요.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell>
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Start your archive
        </p>
        <h1 className="text-3xl font-bold tracking-tight">나만의 캐릭터 목록 시작하기</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          간단한 가입 후 캐릭터를 기록하고 관리할 수 있어요.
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
              autoComplete="new-password"
              aria-describedby="password-hint"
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
          <p id="password-hint" className="text-xs text-muted-foreground">
            비밀번호는 6자 이상으로 설정해 주세요.
          </p>
        </div>

        <Button type="submit" size="lg" className="h-10 w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <UserPlus className="size-4" />
          )}
          {isSubmitting ? '가입 중...' : '회원가입'}
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
        <span>이미 계정이 있으신가요?</span>
        <Link
          to="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          로그인
        </Link>
      </div>
    </AuthShell>
  )
}
