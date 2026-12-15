/* ──────────────────────────────────────────────────────────────────────────
 * خواندن پیکربندیِ محیط — تنها نقطهٔ ورود env برای کلاینت.
 *
 * چرا این لایه؟
 *   Vite متغیرهای VITE_* را در «زمان build» داخل باندل حک می‌کند؛ یعنی برای
 *   تغییر آن‌ها باید دوباره build کرد. در پروداکشن این الگو را با «runtime
 *   injection» جایگزین می‌کنیم: کانتینر هنگام استارت، مقادیر را از env واحد
 *   (.env.production → docker-compose) می‌خواند و در /config.js به‌صورت
 *   window.__ENV__ می‌نویسد. این فایل قبل از باندل لود می‌شود.
 *
 * ترتیب اولویت:
 *   1) window.__ENV__[key]   ← پروداکشن (runtime، منبع واحد)
 *   2) import.meta.env[key]  ← توسعهٔ محلی (از .env در زمان dev/build)
 *
 * مقدار خالی/فاصله‌ای = «تنظیم‌نشده» تا مصرف‌کننده‌ها به پیش‌فرض خود برسند.
 * ────────────────────────────────────────────────────────────────────────── */

type EnvMap = Record<string, string | undefined>

/** خواندن یک متغیر env؛ undefined اگر تنظیم نشده یا خالی باشد. */
export function getEnv(key: string): string | undefined {
  const runtime =
    typeof window !== 'undefined'
      ? (window as unknown as { __ENV__?: EnvMap }).__ENV__
      : undefined

  const value = runtime?.[key] ?? (import.meta.env as unknown as EnvMap)[key]
  return typeof value === 'string' && value.trim() !== '' ? value : undefined
}
