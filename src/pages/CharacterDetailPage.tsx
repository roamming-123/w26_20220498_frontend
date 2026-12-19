import { useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  Loader2,
  Pencil,
  Search,
  Shield,
  Trash2,
  UserRound,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { CharacterForm } from '@/components/CharacterForm'
import { getCharacterImage } from '@/lib/characterImages'
import { getApiErrorMessage } from '@/lib/error'
import { formatDate } from '@/lib/format'
import {
  useCharacter,
  useDeleteCharacter,
  useUpdateCharacter,
} from '@/hooks/useCharacters'

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-32" />
      <Card className="gap-0 overflow-hidden p-0">
        <div className="grid md:grid-cols-[260px_1fr]">
          <Skeleton className="h-64 rounded-none md:h-full" />
          <CardContent className="space-y-5 p-6 sm:p-8">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-40" />
            <div className="flex gap-2 pt-4">
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-9 w-20" />
            </div>
          </CardContent>
        </div>
      </Card>
      <Card className="gap-0 p-0">
        <CardContent className="space-y-4 p-6 sm:p-8">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      </Card>
    </div>
  )
}

export function CharacterDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)

  const { data: character, isPending, isError, error, refetch, isFetching } = useCharacter(id)
  const updateMutation = useUpdateCharacter(id ?? '')
  const deleteMutation = useDeleteCharacter(id ?? '')

  async function handleUpdate(values: Parameters<typeof updateMutation.mutateAsync>[0]) {
    await updateMutation.mutateAsync(values)
    toast.success('캐릭터 정보를 수정했습니다.')
    setIsEditing(false)
  }

  async function handleDelete() {
    try {
      await deleteMutation.mutateAsync()
      toast.success('캐릭터를 삭제했습니다.')
      navigate('/')
    } catch (deleteError) {
      toast.error(getApiErrorMessage(deleteError, '삭제하지 못했습니다. 다시 시도해 주세요.'))
    }
  }

  if (isPending) {
    return <DetailSkeleton />
  }

  if (isError || !character) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          목록으로 돌아가기
        </Link>

        <Card>
          <CardContent className="flex flex-col items-center gap-4 px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-6" />
            </span>
            <div>
              <h1 className="text-lg font-semibold">캐릭터 정보를 불러오지 못했습니다</h1>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                {getApiErrorMessage(error, '삭제되었거나 존재하지 않는 캐릭터일 수 있습니다.')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
                다시 시도
              </Button>
              <Button asChild>
                <Link to="/">목록으로</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isEditing) {
    return (
      <div className="mx-auto max-w-3xl space-y-7">
        <div>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            상세 화면으로 돌아가기
          </button>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Edit character
          </p>
          <h1 className="text-3xl font-bold tracking-tight">캐릭터 정보 수정</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            이름, 소속, 역할, 설명을 자유롭게 수정할 수 있어요.
          </p>
        </div>

        <Card className="gap-0 p-0">
          <CardContent className="p-5 sm:p-8">
            <CharacterForm
              initialValues={{
                name: character.name,
                faction: character.faction ?? '',
                role: character.role ?? '',
                description: character.description,
              }}
              submitLabel="수정 저장"
              submittingLabel="저장 중..."
              isSubmitting={updateMutation.isPending}
              onSubmit={handleUpdate}
              onCancel={() => setIsEditing(false)}
            />
          </CardContent>
        </Card>
      </div>
    )
  }

  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(`도깨비의 세계 ${character.name} 캐릭터`)}`
  const imageUrl = getCharacterImage(character.name, character.id)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        목록으로 돌아가기
      </Link>

      <Card className="gap-0 overflow-hidden p-0">
        <div className="grid md:grid-cols-[260px_1fr]">
          <div className="relative flex h-60 items-center justify-center overflow-hidden bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-400 md:h-auto md:min-h-72">
            <div
              aria-hidden="true"
              className="absolute -right-12 -top-12 size-44 rounded-full border border-white/20"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-24 -left-14 size-56 rounded-full border border-white/15"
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
                  className="relative z-10 h-full w-full object-contain p-4 drop-shadow-[0_14px_28px_rgba(0,0,0,0.28)]"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none'
                    const fallback = event.currentTarget.nextElementSibling
                    if (fallback instanceof HTMLElement) fallback.style.display = 'flex'
                  }}
                />
                <div className="absolute inset-0 z-10 hidden items-center justify-center">
                  <div className="flex size-36 items-center justify-center rounded-full bg-white/15 text-white shadow-2xl ring-1 ring-white/25 backdrop-blur-sm">
                    <UserRound className="size-16" />
                  </div>
                </div>
              </>
            ) : (
              <div className="relative flex size-36 items-center justify-center rounded-full bg-white/15 text-white shadow-2xl ring-1 ring-white/25 backdrop-blur-sm">
                <UserRound className="size-16" />
              </div>
            )}
          </div>

          <CardContent className="flex flex-col justify-center p-6 sm:p-8">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              <UserRound className="size-3.5" />
              Character profile
            </p>
            <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {character.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 font-medium text-secondary-foreground">
                <Shield className="size-3.5" />
                {character.faction || '소속 미정'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 font-medium">
                {character.role || '역할 미정'}
              </span>
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5" />
              {formatDate(character.createdAt)} 등록
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-2">
              <Button asChild className="gap-1.5">
                <a href={searchUrl} target="_blank" rel="noreferrer">
                  <Search className="size-4" />
                  캐릭터 검색
                  <ExternalLink className="size-3.5 opacity-70" />
                </a>
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                <Pencil className="size-4" />
                수정
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    disabled={deleteMutation.isPending}
                  >
                    {deleteMutation.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                    삭제
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>이 캐릭터를 삭제할까요?</AlertDialogTitle>
                    <AlertDialogDescription>
                      ‘{character.name}’의 정보가 모두 삭제되며, 이 작업은 되돌릴 수 없습니다.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>취소</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      className="bg-destructive text-white hover:bg-destructive/90"
                      onClick={handleDelete}
                    >
                      삭제하기
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </div>
      </Card>

      <Card className="gap-0 p-0">
        <CardContent className="p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-2 border-b pb-4">
            <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-primary">
              <UserRound className="size-4" />
            </span>
            <h2 className="text-lg font-bold tracking-tight">설명</h2>
          </div>

          <div className="whitespace-pre-wrap text-[15px] leading-loose text-foreground/85">
            {character.description}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

