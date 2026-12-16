import { useAuthStore } from '@/stores/auth'
import { getEnv } from '@/lib/runtime-config'

/* ──────────────────────────────────────────────────────────────────────────
 * کلاینت HTTP واحد — تنها نقطهٔ اتصال کلاینت به بک‌اند.
 *
 *   • base از VITE_API_BASE_URL ?? '/api' (در dev، '/api' را پراکسی Vite به
 *     بک‌اند هدایت می‌کند؛ نگاه کنید به vite.config.ts).
 *   • توکن DRF را به‌صورت «Authorization: Token <key>» تزریق می‌کند.
 *   • خطاها را به ApiError استانداردِ قابل‌نمایش تبدیل می‌کند (با پیام فارسیِ
 *     قابل‌فهم استخراج‌شده از شکل خطای DRF).
 *   • روی 401 به‌صورت خودکار استور احراز هویت را پاک می‌کند (خروج).
 *
 * React Query در همه‌جا queryFn/mutationFn خود را روی همین تابع می‌سازد.
 * ────────────────────────────────────────────────────────────────────────── */

const BASE_URL = getEnv('VITE_API_BASE_URL') ?? '/api'

/** خطای استاندارد API — status + پیام قابل‌نمایش + بدنهٔ خام برای دیباگ. */
export class ApiError extends Error {
  status: number
  data: unknown
  constructor(status: number, message: string, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

/** اتصال base و path با یک اسلش (بدون دوتاشدن یا حذف اسلش). */
function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path
  return `${BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
}

/**
 * استخراج یک پیام انسانیِ فارسی/خام از شکل خطای DRF.
 *
 * DRF خطاها را به چند شکل برمی‌گرداند:
 *   { detail: "..." }                         → خطای سطح‌بالا
 *   { non_field_errors: ["..."] }             → خطای اعتبارسنجی سراسری (مثل لاگین)
 *   { email: ["..."], password: ["..."] }     → خطای فیلدی
 * این تابع اولین پیام معنادار را برمی‌گرداند.
 */
function extractMessage(data: unknown, fallback: string): string {
  if (typeof data === 'string' && data.trim()) return data
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>
    if (typeof obj.detail === 'string') return obj.detail
    if (Array.isArray(obj.non_field_errors) && obj.non_field_errors.length) {
      return String(obj.non_field_errors[0])
    }
    /* اولین خطای فیلدی (آرایه یا رشته) */
    for (const value of Object.values(obj)) {
      if (Array.isArray(value) && value.length) return String(value[0])
      if (typeof value === 'string' && value.trim()) return value
    }
  }
  return fallback
}

interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  /** بدنهٔ درخواست؛ اگر شیء باشد به JSON تبدیل می‌شود. */
  body?: unknown
  /** اگر true، هدر Authorization تزریق نمی‌شود (مثل خود لاگین). */
  skipAuth?: boolean
}

/**
 * fetch مرکزی. خروجی JSON را به‌صورت T برمی‌گرداند (یا undefined برای 204).
 * در صورت خطا ApiError پرتاب می‌کند.
 */
export async function apiFetch<T = unknown>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { body, skipAuth, headers, ...rest } = options

  const finalHeaders = new Headers(headers)
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !isFormData && !finalHeaders.has('Content-Type')) {
    finalHeaders.set('Content-Type', 'application/json')
  }

  if (!skipAuth) {
    const token = useAuthStore.getState().token
    const authScheme = getEnv('VITE_AUTH_SCHEME') ?? 'Bearer'
    if (token) finalHeaders.set('Authorization', `${authScheme} ${token}`)
  }

  let res: Response
  try {
    res = await fetch(buildUrl(path), {
      ...rest,
      headers: finalHeaders,
      body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
    })
  } catch (err) {
    /* لغو درخواست (AbortController) باید همان AbortError بماند تا React Query
       آن را به‌عنوان «کنسل‌شده» نادیده بگیرد، نه خطای شبکه. */
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    /* خطای شبکه (آفلاین/CORS/قطع اتصال) — status=0 */
    throw new ApiError(0, 'ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید.')
  }

  /* 401 → فقط اگر توکن داشتیم (واردشده بودیم) خروج خودکار می‌کنیم.
     اگر اصلاً توکنی نبود، درخواست anonymous بوده و نیازی به clearAuth نیست. */
  if ((res.status === 401 || (res.status === 403 && path.startsWith('admin/'))) && useAuthStore.getState().token) {
    useAuthStore.getState().clearAuth()
  }

  const text = await res.text()
  const data = text ? safeJson(text) : undefined

  if (!res.ok) {
    throw new ApiError(res.status, extractMessage(data, `خطای سرور (${res.status})`), data)
  }

  return data as T
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
