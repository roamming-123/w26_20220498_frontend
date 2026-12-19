import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  createCharacter,
  deleteCharacter,
  getCharacter,
  getCharacters,
  updateCharacter,
} from '@/api/CharacterApi'
import type { CreateCharacterRequest, UpdateCharacterRequest } from '@/types/api'

export type CharacterFormValues = Omit<CreateCharacterRequest, 'userId'>

export const characterKeys = {
  all: ['characters'] as const,
  list: () => [...characterKeys.all, 'list'] as const,
  detail: (id: string) => [...characterKeys.all, 'detail', id] as const,
}

export function useCharacters() {
  return useQuery({
    queryKey: characterKeys.list(),
    queryFn: getCharacters,
  })
}

export function useCharacter(id: string | undefined) {
  return useQuery({
    queryKey: characterKeys.detail(id ?? ''),
    queryFn: () => getCharacter(id as string),
    enabled: Boolean(id),
  })
}

export function useCreateCharacter() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CharacterFormValues) => createCharacter(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: characterKeys.all })
    },
  })
}

export function useUpdateCharacter(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateCharacterRequest) => updateCharacter(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: characterKeys.all })
    },
  })
}

export function useDeleteCharacter(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => deleteCharacter(id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: characterKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: characterKeys.list() })
    },
  })
}
