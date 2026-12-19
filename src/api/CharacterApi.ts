import { axiosInstance } from '@/api/axiosInstance'
import { getUserIdFromAccessToken } from '@/lib/jwt'
import { useAuthStore } from '@/store/useAuthStore'
import type {
  CharacterResponse,
  CreateCharacterRequest,
  UpdateCharacterRequest,
} from '@/types/api'

export async function getCharacters(): Promise<CharacterResponse[]> {
  const { data } = await axiosInstance.get<CharacterResponse[]>('/api/v1/characters')
  return data
}

export async function getCharacter(id: string): Promise<CharacterResponse> {
  const { data } = await axiosInstance.get<CharacterResponse>(`/api/v1/characters/${id}`)
  return data
}

export async function createCharacter(
  payload: Omit<CreateCharacterRequest, 'userId'>,
): Promise<CharacterResponse> {
  const accessToken = useAuthStore.getState().accessToken
  const userId = accessToken ? getUserIdFromAccessToken(accessToken) : null

  if (!userId) {
    throw new Error('로그인 정보를 확인할 수 없습니다. 다시 로그인해 주세요.')
  }

  const { data } = await axiosInstance.post<CharacterResponse>('/api/v1/characters', {
    userId,
    ...payload,
  })
  return data
}

export async function updateCharacter(
  id: string,
  payload: UpdateCharacterRequest,
): Promise<CharacterResponse> {
  const { data } = await axiosInstance.put<CharacterResponse>(
    `/api/v1/characters/${id}`,
    payload,
  )
  return data
}

export async function deleteCharacter(id: string): Promise<void> {
  await axiosInstance.delete(`/api/v1/characters/${id}`)
}
