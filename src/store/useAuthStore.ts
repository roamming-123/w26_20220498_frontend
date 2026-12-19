import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { SupabaseTokenResponse } from '@/types/api'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  email: string | null
  setSession: (tokens: SupabaseTokenResponse, email: string) => void
  setTokens: (tokens: Pick<SupabaseTokenResponse, 'access_token' | 'refresh_token'>) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      email: null,
      setSession: (tokens, email) =>
        set({
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          email,
        }),
      setTokens: (tokens) =>
        set({
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
        }),
      clearAuth: () =>
        set({
          accessToken: null,
          refreshToken: null,
          email: null,
        }),
    }),
    {
      name: 'character-archive-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        email: state.email,
      }),
    },
  ),
)

