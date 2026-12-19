import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

import { SESSION_EXPIRED_KEY } from '@/lib/constants'
import { useAuthStore } from '@/store/useAuthStore'
import { useUiStore } from '@/store/useUiStore'
import type { SupabaseTokenResponse } from '@/types/api'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080')
  .trim()
  .replace(/\/$/, '')

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

let refreshPromise: Promise<string> | null = null
let activeRequests = 0
let warmUpTimer: ReturnType<typeof setTimeout> | null = null
let warmUpShown = false
let redirectingToLogin = false

function beginRequest() {
  activeRequests += 1

  if (activeRequests === 1) {
    warmUpShown = false
    warmUpTimer = setTimeout(() => {
      if (activeRequests > 0) {
        warmUpShown = true
        useUiStore.getState().setWarmingUp(true)
      }
    }, 3000)
  }
}

function finishRequest() {
  activeRequests = Math.max(0, activeRequests - 1)

  if (activeRequests === 0) {
    if (warmUpTimer) {
      clearTimeout(warmUpTimer)
      warmUpTimer = null
    }

    if (warmUpShown) {
      warmUpShown = false
      useUiStore.getState().setWarmingUp(false)
    }
  }
}

function forceLogin() {
  useAuthStore.getState().clearAuth()
  useUiStore.getState().setWarmingUp(false)

  if (redirectingToLogin || window.location.pathname === '/login') {
    return
  }

  redirectingToLogin = true
  sessionStorage.setItem(SESSION_EXPIRED_KEY, '1')
  window.location.replace('/login')
}

function isAuthRequest(url?: string) {
  return Boolean(url?.includes('/api/v1/auth/'))
}

async function requestNewAccessToken() {
  const refreshToken = useAuthStore.getState().refreshToken

  if (!refreshToken) {
    throw new Error('No refresh token available')
  }

  const response = await axios.post<SupabaseTokenResponse>(
    `${BASE_URL}/api/v1/auth/refresh`,
    { refreshToken },
    {
      headers: { 'Content-Type': 'application/json' },
      timeout: 60_000,
    },
  )

  const { access_token, refresh_token } = response.data

  useAuthStore.getState().setTokens({
    access_token,
    refresh_token: refresh_token || refreshToken,
  })

  return access_token
}

export const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 60_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

axiosInstance.interceptors.request.use((config) => {
  beginRequest()

  const accessToken = useAuthStore.getState().accessToken

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

axiosInstance.interceptors.response.use(
  (response) => {
    finishRequest()
    return response
  },
  async (error: AxiosError) => {
    finishRequest()

    const originalRequest = error.config as RetryableRequestConfig | undefined

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthRequest(originalRequest.url)
    ) {
      return Promise.reject(error)
    }

    if (!useAuthStore.getState().refreshToken) {
      forceLogin()
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = requestNewAccessToken().finally(() => {
          refreshPromise = null
        })
      }

      const accessToken = await refreshPromise
      originalRequest.headers.Authorization = `Bearer ${accessToken}`

      return axiosInstance(originalRequest)
    } catch (refreshError) {
      forceLogin()
      return Promise.reject(refreshError)
    }
  },
)

export { BASE_URL }
