/* setStateِ همگام درونِ effect این‌جا عمدی است: state دو لایه (top/bottom/loaded)
   باید با تغییرِ propِ src هماهنگ شود تا crossfade راه بیفتد — همان الگوی
   «تنظیمِ state هنگام تغییرِ prop». پس این قاعده برای کلِ فایل غیرفعال است. */
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/* AppImage — معادلِ وبیِ CachedNetworkImage فلاتر.
 *
 * مشکلی که حل می‌کند: <img> خام در وب تصویر را به‌صورتِ progressive (خط‌به‌خط از
 * بالا به پایین، همان‌طور که بایت‌ها می‌رسند) رندر می‌کند. فلاتر با CachedNetworkImage
 * تا دیکودِ کاملِ تصویر چیزی نشان نمی‌دهد و سپس آن را یکجا با fade-in نرم نمایش می‌دهد.
 *
 * استراتژیِ دو لایه (Two-Layer Crossfade) — چرا و چطور:
 *  در upgrade (placeholderِ کم‌کیفیتِ کش‌شده → نسخهٔ پرکیفیتِ hero) اگر src همان
 *  المانِ زنده‌ای را که الان opacity-100 است عوض کنیم، مرورگر (به‌ویژه در WebView و
 *  تصاویرِ cross-origin) ممکن است دوباره fetch کند و بایت‌های جدید را خط‌به‌خط روی
 *  تصویرِ فعلی نقاشی کند (افکتِ «کرکره‌ای»). decode()ِ خارج از DOM هم این را قطعی
 *  حل نمی‌کند. پس به‌جایش دو لایه می‌سازیم:
 *   - لایهٔ پایین (bottom): آخرین تصویرِ کاملاً لودشده؛ روی صفحه می‌ماند تا سیاهی/پرش
 *     دیده نشود.
 *   - لایهٔ بالا (top): تصویرِ جدید روی یک تگِ تازه با opacity-0 (نامرئی) دانلود
 *     می‌شود؛ خودِ DOM نامحسوس fetch می‌کند. به‌محضِ onLoad (لودِ کامل) با
 *     transition-opacity روی لایهٔ پایین fade-in می‌شود و سپس لایهٔ پایین پاک می‌گردد.
 *  چون لایهٔ بالا تا لودِ کامل نامرئی است، هیچ‌وقت رندرِ ناقص دیده نمی‌شود.
 *
 *  - یک لایهٔ placeholder/شیمر فقط وقتی هیچ تصویری برای نمایش نیست (بارِ اول).
 *  - onError: در بارِ اول fallback نشان داده می‌شود؛ در upgrade به تصویرِ قبلی
 *    برمی‌گردیم (هیچ‌وقت downgrade یا سیاهی).
 *
 *  نکتهٔ استفاده: ریشهٔ این کامپوننت `absolute inset-0` است؛ پس والدش باید `relative`
 *  و دارای ابعادِ مشخص باشد (مثلِ کارت‌های خانه: Avatar / EventCard / SongCard). */
type AppImageProps = {
  src?: string | null
  alt?: string
  className?: string
  /** کلاسِ لایهٔ placeholder که تا آماده‌شدنِ تصویر دیده می‌شود (پیش‌فرض: پس‌زمینهٔ ملایم). */
  placeholderClassName?: string
  /** محتوای fallback هنگام خطا یا نبودِ src (مثلِ Pattern/گرادیان). اگر ندهیم placeholder می‌ماند. */
  fallback?: React.ReactNode
  /** برای تصاویرِ above-the-fold (hero): بارگذاریِ زودهنگام و پراولویت به‌جای lazy. */
  eager?: boolean
  onError?: () => void
}

export function AppImage({
  src,
  alt = '',
  className,
  placeholderClassName,
  fallback,
  eager = false,
  onError,
}: AppImageProps) {
  /* top = تصویرِ هدف (لایهٔ بالا، در حال یا پس از لود). bottom = آخرین تصویرِ
     کاملاً لودشده که تا fade-inِ top روی صفحه نگه داشته می‌شود. */
  const [top, setTop] = useState<string | null>(src ?? null)
  const [bottom, setBottom] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false) // آیا لایهٔ بالا کامل لود شده؟
  const [failed, setFailed] = useState(false)
  const topImgRef = useRef<HTMLImageElement>(null)
  const topRef = useRef<string | null>(src ?? null) // برای تشخیصِ no-op بدونِ افزودنِ top به deps
  const shownRef = useRef<string | null>(null) // آخرین src که کاملاً لود و نمایش داده شد

  useEffect(() => {
    if (!src) {
      topRef.current = null
      setTop(null)
      setBottom(null)
      setLoaded(false)
      setFailed(false)
      shownRef.current = null
      return
    }

    setFailed(false)
    if (topRef.current === src) return // همان تصویرِ هدف؛ کاری لازم نیست

    /* src عوض شد: تصویرِ فعلیِ روی صفحه (آخرین لودشده) را به لایهٔ پایین می‌بریم تا
       حین دانلودِ نامرئیِ لایهٔ بالا دیده شود. سپس لایهٔ بالا را با تگِ تازه (تغییرِ
       key) و opacity-0 می‌سازیم تا fetchِ جدید روی المانِ نامرئی انجام شود. */
    const underneath = shownRef.current && shownRef.current !== src ? shownRef.current : null
    if (underneath) setBottom(underneath)
    topRef.current = src
    setTop(src)
    setLoaded(false)
  }, [src])

  /* پوششِ تصاویری که از کش فوراً complete‌اند و ممکن است onLoadِ React برایشان فایر
     نشود — پس از هر تغییرِ top، کاملی را مستقیم چک می‌کنیم تا crossfade شروع شود. */
  useEffect(() => {
    if (!top) return
    const el = topImgRef.current
    if (el && el.src === top && el.complete && el.naturalWidth > 0) {
      shownRef.current = top
      setLoaded(true)
    }
  }, [top])

  const handleTopError = () => {
    if (bottom) {
      // upgrade ناموفق: تصویرِ شکستهٔ بالا را دور می‌ریزیم و روی همان تصویرِ قبلیِ
      // لایهٔ پایین می‌مانیم (بدونِ سیاهی، بدونِ downgradeِ آشکار به کاربر).
      topRef.current = bottom
      setTop(bottom)
      setBottom(null)
      setLoaded(true)
    } else {
      setFailed(true)
      setLoaded(false)
      onError?.()
    }
  }

  const showFallback = !src || failed
  // شیمر فقط وقتی هیچ تصویری (نه بالا، نه پایین) برای نمایش نیست: یعنی بارِ اول.
  const showSkeleton = !showFallback && !bottom && !loaded

  return (
    <span className="absolute inset-0 block overflow-hidden">
      {showSkeleton && (
        <span className={cn('absolute inset-0 animate-pulse bg-white/[0.06]', placeholderClassName)} aria-hidden />
      )}

      {showFallback && fallback}

      {/* لایهٔ پایین — آخرین تصویرِ لودشده؛ از کش فوری رندر می‌شود (بدونِ کرکره). */}
      {!showFallback && bottom && (
        <img
          key={`bottom-${bottom}`}
          src={bottom}
          alt=""
          aria-hidden
          decoding="async"
          className={cn('absolute inset-0 size-full object-cover', className)}
        />
      )}

      {/* لایهٔ بالا — تصویرِ هدف؛ تا onLoad نامرئی (opacity-0) دانلود می‌شود و سپس
          روی لایهٔ پایین fade-in می‌گردد. تغییرِ key با هر src یعنی تگِ کاملاً تازه،
          پس fetchِ جدید هیچ‌وقت روی یک المانِ visible دیده نمی‌شود. */}
      {!showFallback && top && (
        <img
          key={`top-${top}`}
          ref={topImgRef}
          src={top}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
          onLoad={() => { shownRef.current = top; setLoaded(true) }}
          onError={handleTopError}
          onTransitionEnd={(e) => { if (e.propertyName === 'opacity' && loaded) setBottom(null) }}
          className={cn(
            'absolute inset-0 size-full object-cover transition-opacity duration-[400ms] ease-out',
            loaded ? 'opacity-100' : 'opacity-0',
            className,
          )}
        />
      )}
    </span>
  )
}
