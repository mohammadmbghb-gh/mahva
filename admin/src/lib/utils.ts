import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
export const toFa = (n: number | string) => String(n).replace(/\d/g, (d) => FA_DIGITS[+d])

/**
 * استخراج URL تصویر از thumbnailِ خامِ بک‌اند.
 * ورودی می‌تواند رشته باشد یا آبجکتی مثل { sm, md, lg } یا { thumb, medium, large }.
 */
export function thumbnailUrl(thumbnail: unknown): string | null {
  if (!thumbnail) return null
  if (typeof thumbnail === 'string') return thumbnail.trim() || null
  if (typeof thumbnail === 'object') {
    const o = thumbnail as Record<string, unknown>
    const v = o.md ?? o.medium ?? o.lg ?? o.large ?? o.sm ?? o.thumb ?? Object.values(o)[0]
    return v != null ? String(v).trim() || null : null
  }
  return null
}

/** ثانیه → «م:ثث» با ارقام فارسی (مثلاً ۳:۰۵). مقادیر نامعتبر → ۰:۰۰ */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return toFa(`${m}:${String(s).padStart(2, '0')}`)
}
