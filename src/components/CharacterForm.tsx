import { useState } from 'react'
import { CircleAlert, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getApiErrorMessage } from '@/lib/error'
import type { CharacterFormValues } from '@/hooks/useCharacters'

interface CharacterFormProps {
  initialValues?: CharacterFormValues
  submitLabel: string
  submittingLabel: string
  isSubmitting: boolean
  onSubmit: (values: CharacterFormValues) => Promise<void>
  onCancel: () => void
}

type FormErrors = Partial<Record<'name' | 'faction' | 'role' | 'description', string>>

const defaultValues: CharacterFormValues = {
  name: '',
  faction: '',
  role: '',
  description: '',
}

function normalizeOptional(value: string | null | undefined) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

export function CharacterForm({
  initialValues,
  submitLabel,
  submittingLabel,
  isSubmitting,
  onSubmit,
  onCancel,
}: CharacterFormProps) {
  const [values, setValues] = useState<CharacterFormValues>({
    name: initialValues?.name ?? defaultValues.name,
    faction: initialValues?.faction ?? defaultValues.faction,
    role: initialValues?.role ?? defaultValues.role,
    description: initialValues?.description ?? defaultValues.description,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)

  function updateField<K extends keyof CharacterFormValues>(
    field: K,
    value: CharacterFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setServerError(null)
  }

  function validate() {
    const nextErrors: FormErrors = {}

    if (!values.name.trim()) {
      nextErrors.name = '캐릭터 이름을 입력해 주세요.'
    }

    if (!values.description.trim()) {
      nextErrors.description = '캐릭터 설명을 입력해 주세요.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setServerError(null)

    if (!validate()) {
      return
    }

    try {
      await onSubmit({
        name: values.name.trim(),
        faction: normalizeOptional(values.faction),
        role: normalizeOptional(values.role),
        description: values.description.trim(),
      })
    } catch (error) {
      setServerError(getApiErrorMessage(error, '저장하지 못했습니다. 다시 시도해 주세요.'))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <p>{serverError}</p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="name">캐릭터 이름</Label>
          <Input
            id="name"
            value={values.name}
            onChange={(event) => updateField('name', event.target.value)}
            placeholder="예: 한월"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
            autoFocus
          />
          {errors.name && (
            <p id="name-error" className="text-xs font-medium text-destructive">
              {errors.name}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="faction">소속</Label>
          <Input
            id="faction"
            value={values.faction ?? ''}
            onChange={(event) => updateField('faction', event.target.value)}
            placeholder="예: 도깨비단"
            aria-invalid={Boolean(errors.faction)}
            aria-describedby={errors.faction ? 'faction-error' : undefined}
          />
          {errors.faction && (
            <p id="faction-error" className="text-xs font-medium text-destructive">
              {errors.faction}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="role">역할</Label>
          <Input
            id="role"
            value={values.role ?? ''}
            onChange={(event) => updateField('role', event.target.value)}
            placeholder="예: 전투 요원"
            aria-invalid={Boolean(errors.role)}
            aria-describedby={errors.role ? 'role-error' : undefined}
          />
          {errors.role && (
            <p id="role-error" className="text-xs font-medium text-destructive">
              {errors.role}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="description">설명</Label>
          <span className="text-xs text-muted-foreground">{values.description.length}자</span>
        </div>
        <Textarea
          id="description"
          value={values.description}
          onChange={(event) => updateField('description', event.target.value)}
          placeholder="캐릭터의 배경, 성격, 특징 등을 적어 주세요."
          rows={10}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'description-error' : undefined}
          className="resize-y leading-relaxed"
        />
        {errors.description && (
          <p id="description-error" className="text-xs font-medium text-destructive">
            {errors.description}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          취소
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting} className="min-w-28">
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </form>
  )
}
