import { AlertCircle, ArrowRight, BadgeInfo, BookUser, Plus, RotateCw, UserRound } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getCharacterImage } from '@/lib/characterImages'
import { getApiErrorMessage } from '@/lib/error'
import { useCharacters } from '@/hooks/useCharacters'
import { useAuthStore } from '@/store/useAuthStore'

const coverGradients = [
  'from-violet-500 via-purple-500 to-fuchsia-400',
  'from-rose-400 via-pink-500 to-orange-300',
  'from-sky-400 via-blue-500 to-indigo-500',
  'from-emerald-400 via-teal-500 to-cyan-500',
  'from-amber-300 via-orange-400 to-rose-400',
  'from-indigo-400 via-violet-500 to-purple-600',
]

function getCoverGradient(id: string) {
  const sum = [...id].reduce((total, character) => total + character.charCodeAt(0), 0)
  return coverGradients[sum % coverGradients.length]
}

function CharacterCardSkeleton() {
  return (
    <Card className="gap-0 overflow-hidden p-0">
      <Skeleton className="h-32 w-full rounded-none" />
      <CardContent className="space-y-4 p-5">
        <div className="space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-4 w-24" />
      </CardContent>
    </Card>
  )
}

export function CharacterListPage() {
  const email = useAuthStore((state) => state.email)
  const { data: characters, isPending, isError, error, refetch, isFetching } = useCharacters()

  const nickname = email?.split('@')[0]

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            <BookUser className="size-3.5" />
            My character archive
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">내 캐릭터</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {nickname ? `${nickname}님이` : '내가'} 기록한 캐릭터를 한눈에 관리해 보세요.
          </p>
        </div>

        <Button asChild size="lg" className="self-start sm:self-auto">
          <Link to="/characters/new">
            <Plus className="size-4" />
            새 캐릭터 등록
          </Link>
        </Button>
      </div>

      {!isPending && !isError && characters && characters.length > 0 && (
        <div className="flex items-center gap-2 border-b pb-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <UserRound className="size-4 text-primary" />
            총 {characters.length}명
          </span>
          <span className="text-border">·</span>
          <span>소속, 역할, 설명을 정리해 두고 언제든 수정할 수 있어요.</span>
        </div>
      )}

      {isPending && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <CharacterCardSkeleton key={index} />
          ))}
        </div>
      )}

      {isError && (
        <Card className="border-none bg-card">
          <CardContent className="flex flex-col items-center gap-4 px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-6" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">목록을 불러오지 못했습니다</h2>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                {getApiErrorMessage(error, '잠시 후 다시 시도해 주세요.')}
              </p>
            </div>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RotateCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
              다시 시도
            </Button>
          </CardContent>
        </Card>
      )}

      {!isPending && !isError && characters?.length === 0 && (
        <Card className="border-none bg-card">
          <CardContent className="flex flex-col items-center px-6 py-20 text-center">
            <div className="relative mb-6">
              <div className="absolute inset-0 rounded-full bg-primary/15 blur-2xl" />
              <span className="relative flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-fuchsia-100 text-primary">
                <UserRound className="size-9" />
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight">아직 등록한 캐릭터가 없어요</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              첫 캐릭터를 등록해 보세요. 이름, 소속, 역할, 설명을 저장해 둘 수 있어요.
            </p>
            <Button asChild size="lg" className="mt-6">
              <Link to="/characters/new">
                <Plus className="size-4" />
                첫 캐릭터 등록하기
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {!isPending && !isError && characters && characters.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((character) => {
            const imageUrl = getCharacterImage(character.name, character.id)

            return (
              <Link
                key={character.id}
                to={`/characters/${character.id}`}
                className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Card className="h-full gap-0 p-0 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-primary/10">
                  <div
                    className={`relative flex h-32 items-center justify-center overflow-hidden bg-gradient-to-br ${getCoverGradient(character.id)}`}
                  >
                    <div
                      aria-hidden="true"
                      className="absolute -right-10 -top-12 size-36 rounded-full border border-white/20"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-20 -left-12 size-44 rounded-full border border-white/15"
                    />

                    {imageUrl ? (
                      <>
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.35),transparent_65%)]"
                        />
                        <img
                          src={imageUrl}
                          alt={`${character.name} 이미지`}
                          loading="lazy"
                          className="relative z-10 h-full w-full object-contain p-2 drop-shadow-[0_10px_20px_rgba(0,0,0,0.25)] transition-transform duration-500 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none'
                            const fallback = event.currentTarget.nextElementSibling
                            if (fallback instanceof HTMLElement) fallback.style.display = 'flex'
                          }}
                        />
                        <div className="absolute inset-0 z-10 hidden items-center justify-center text-white">
                          <div className="flex size-20 items-center justify-center rounded-full bg-white/15 text-white shadow-lg ring-1 ring-white/25 backdrop-blur-sm">
                            <UserRound className="size-10" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex size-20 items-center justify-center rounded-full bg-white/15 text-white shadow-lg ring-1 ring-white/25 backdrop-blur-sm transition-transform duration-500 group-hover:scale-105">
                        <UserRound className="size-10" />
                      </div>
                    )}

                    {character.faction && (
                      <span className="absolute right-3 top-3 z-20 inline-flex max-w-[60%] items-center gap-1 truncate rounded-full bg-black/25 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                        <BadgeInfo className="size-3" />
                        {character.faction}
                      </span>
                    )}
                  </div>

                  <CardContent className="flex flex-1 flex-col p-5">
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-bold tracking-tight transition-colors group-hover:text-primary">
                        {character.name}
                      </h2>
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">
                        {character.role || '역할 미정'}
                      </p>
                    </div>

                    <p className="mt-4 line-clamp-4 flex-1 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                      {character.description}
                    </p>

                    <div className="mt-5 flex items-center justify-end gap-1 border-t pt-3 text-xs font-semibold text-primary">
                      자세히 보기
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

