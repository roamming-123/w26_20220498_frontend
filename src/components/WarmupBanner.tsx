import { Loader2 } from 'lucide-react'

import { useUiStore } from '@/store/useUiStore'

/**
 * Render 무료 플랜 콜드 스타트 안내 배너.
 * - axios 요청이 3초 이상 지연되면 axiosInstance가 useUiStore.isWarmingUp을 true로 설정한다.
 * - isWarmingUp이 true일 때만 화면 하단에 안내 배너를 표시하고, 요청이 끝나면 자동으로 숨긴다.
 */
export function WarmupBanner() {
  const isWarmingUp = useUiStore((state) => state.isWarmingUp)

  if (!isWarmingUp) {
    return null
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-5 z-[100] mx-auto flex max-w-md items-start gap-3 rounded-xl border border-primary/20 bg-card/95 px-4 py-3.5 shadow-xl shadow-primary/10 backdrop-blur-md animate-in slide-in-from-bottom-4 fade-in duration-300 sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
    >
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Loader2 className="size-4 animate-spin" />
      </span>
      <div>
        <p className="text-sm font-semibold text-foreground">백엔드 서버를 깨우는 중입니다</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
          무료 플랜은 첫 요청 시 지연될 수 있습니다. 최대 1분 정도 소요될 수 있습니다...
        </p>
      </div>
    </div>
  )
}
