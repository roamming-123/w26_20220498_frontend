import { axiosInstance } from '@/api/axiosInstance'
import type { AuthRequest, SupabaseTokenResponse } from '@/types/api'

export async function login(payload: AuthRequest): Promise<SupabaseTokenResponse> {
  const { data } = await axiosInstance.post<SupabaseTokenResponse>('/api/v1/auth/login', payload)
  return data
}

export async function signup(payload: AuthRequest): Promise<void> {
  await axiosInstance.post('/api/v1/auth/signup', payload)
}

export async function logout(): Promise<void> {
  await axiosInstance.post('/api/v1/auth/logout')
}
