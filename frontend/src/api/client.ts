import axios, { AxiosError } from 'axios'
import { useAuthStore } from '@/store/auth'

export interface ValidationIssue {
  loc: (string | number)[]
  msg: string
  type: string
}

interface ApiErrorBody {
  detail?: string | ValidationIssue[]
}

export class ApiError extends Error {
  status: number
  issues: ValidationIssue[]

  constructor(message: string, status: number, issues: ValidationIssue[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.issues = issues
  }
}

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

export const http = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

function isValidationIssue(value: unknown): value is ValidationIssue {
  return (
    typeof value === 'object' &&
    value !== null &&
    'msg' in value &&
    'loc' in value
  )
}

function parseErrorBody(body: unknown): { message: string; issues: ValidationIssue[] } {
  if (typeof body === 'string') {
    return { message: 'Ошибка сервера. Попробуйте позже.', issues: [] }
  }

  if (!body || typeof body !== 'object' || !('detail' in body)) {
    return { message: 'Неизвестная ошибка сервера', issues: [] }
  }

  const detail = (body as ApiErrorBody).detail

  if (typeof detail === 'string') {
    return { message: detail, issues: [] }
  }

  if (Array.isArray(detail)) {
    const issues = detail.filter(isValidationIssue)
    const message = issues
      .map((issue) => {
        const field = issue.loc.filter((part) => part !== 'body').join('.')
        return field ? `${field}: ${issue.msg}` : issue.msg
      })
      .join('; ')
    return { message: message || 'Ошибка валидации', issues }
  }

  return { message: 'Неизвестная ошибка сервера', issues: [] }
}

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      if (error.response.status === 401) {
        useAuthStore.getState().clearAuth()
      }
      const { message, issues } = parseErrorBody(error.response.data)
      return Promise.reject(new ApiError(message, error.response.status, issues))
    }

    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new ApiError('Сервер не ответил вовремя', 0))
    }

    return Promise.reject(
      new ApiError(
        'Не удалось связаться с сервером. Проверьте, что бэкенд запущен.',
        0,
      ),
    )
  },
)

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Что-то пошло не так'
}
