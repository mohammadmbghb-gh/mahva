import { apiFetch } from '@/services/http'

/* ──────────────────────────────────────────────────────────────────────────
 * سرویس آپلود مشترک فرم‌های داشبورد.
 *
 * فایل را به endpoint داشبورد می‌فرستد و یک URL برمی‌گرداند. این URL را به‌صورت
 * رشته در بدنهٔ ساخت/ویرایش (مثل avatar_url ناشر یا thumbnail_url آلبوم) می‌فرستیم؛
 * بک‌اند رشته را به filer.Image دائمی تبدیل می‌کند.
 * ────────────────────────────────────────────────────────────────────────── */

export interface UploadResult {
  success: boolean
  url: string
  name: string
  size: string
}

/** آپلود یک فایل به داشبورد و دریافت URLِ قابل‌ارسال در فرم‌ها. */
export async function uploadMedia(file: File): Promise<UploadResult> {
  const form = new FormData()
  form.append('file', file)
  // body=FormData → apiFetch هدر Content-Type نمی‌گذارد و توکن را تزریق می‌کند.
  return apiFetch<UploadResult>('/hussainya/dashboard/upload-media/', {
    method: 'POST',
    body: form,
  })
}
