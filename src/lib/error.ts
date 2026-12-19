import axios from 'axios'

interface ApiErrorBody {
  message?: string
  error?: string
  detail?: string
}

export function getApiErrorMessage(error: unknown, fallback = '요청을 처리하지 못했습니다.') {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | string | undefined

    if (typeof data === 'string' && data.trim()) {
      return data
    }

    if (data && typeof data === 'object') {
      return data.message || data.error || data.detail || fallback
    }

    if (error.message) {
      return error.message
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}
