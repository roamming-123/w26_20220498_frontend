export interface AuthRequest {
  email: string
  password: string
}

export interface SupabaseTokenResponse {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface CharacterResponse {
  id: string
  createdAt: string
  userId: string
  name: string
  faction: string | null
  role: string | null
  description: string
}

export interface CreateCharacterRequest {
  userId: string
  name: string
  faction?: string | null
  role?: string | null
  description: string
}

export interface UpdateCharacterRequest {
  name: string
  faction?: string | null
  role?: string | null
  description: string
}
