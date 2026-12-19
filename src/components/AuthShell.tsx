import type { ReactNode } from 'react'
import { Sparkles, UserRound } from 'lucide-react'
import { Link } from 'react-router'

interface AuthShellProps {
  children: ReactNode
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="relative min-h-svh overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="mx-auto grid min-h-svh w-full max-w-6xl lg:grid-cols-[1.05fr_1fr]">
        <aside className="relative hidden overflow-hidden bg-primary p-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-white/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full border border-white/10"
          />

          <Link to="/login" className="relative flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <UserRound className="size-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">Character Archive</span>
          </Link>

          <div className="relative max-w-md">
            <div className="relative mx-auto mb-12 flex size-48 items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-white/10 blur-2xl" />
              <div className="relative flex size-44 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,_oklch(0.82_0.12_295),_oklch(0.35_0.12_294)_70%)] shadow-2xl ring-1 ring-white/20">
                <div className="flex size-20 items-center justify-center rounded-full bg-white/15 backdrop-blur">
                  <UserRound className="size-10 text-white" />
                </div>
              </div>
              <Sparkles className="absolute -right-1 top-3 size-7 text-amber-200" />
            </div>

            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
              <span className="h-px w-8 bg-white/40" />
              My characters
            </p>
            <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
              나만의 캐릭터를,
              <br />
              한곳에 기록하세요.
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              이름, 소속, 역할, 설명을 정리하고 언제든 다시 확인하고 수정할 수 있어요.
            </p>
          </div>

          <p className="relative text-xs text-white/45">
            캐릭터가 늘어날수록 나만의 세계관도 함께 완성됩니다.
          </p>
        </aside>

        <main className="flex min-h-svh items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <Link to="/login" className="mb-10 flex items-center gap-2.5 lg:hidden">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <UserRound className="size-5" />
              </span>
              <span className="text-base font-bold tracking-tight">Character Archive</span>
            </Link>

            {children}

            <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
              캐릭터를 기록하는 공간
              <span className="mx-1.5 text-border">·</span>
              Character Archive
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
