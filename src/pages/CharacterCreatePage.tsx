import { ArrowLeft, Sparkles, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { CharacterForm } from '@/components/CharacterForm'
import { Card, CardContent } from '@/components/ui/card'
import { useCreateCharacter } from '@/hooks/useCharacters'

export function CharacterCreatePage() {
  const navigate = useNavigate()
  const createMutation = useCreateCharacter()

  async function handleSubmit(values: Parameters<typeof createMutation.mutateAsync>[0]) {
    await createMutation.mutateAsync(values)
    toast.success('새 캐릭터를 등록했습니다.', {
      description: '내 캐릭터 목록에 추가되었습니다.',
    })
    navigate('/')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <div>
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          목록으로 돌아가기
        </Link>

        <div className="flex items-start gap-4">
          <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary sm:flex">
            <UserRound className="size-6" />
          </span>
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              <Sparkles className="size-3.5" />
              Add a character
            </p>
            <h1 className="text-3xl font-bold tracking-tight">새 캐릭터 등록</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              이름, 소속, 역할, 설명을 기록해 나만의 캐릭터 목록을 만들어 보세요.
            </p>
          </div>
        </div>
      </div>

      <Card className="gap-0 p-0">
        <CardContent className="p-5 sm:p-8">
          <CharacterForm
            submitLabel="캐릭터 등록"
            submittingLabel="등록 중..."
            isSubmitting={createMutation.isPending}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/')}
          />
        </CardContent>
      </Card>
    </div>
  )
}
