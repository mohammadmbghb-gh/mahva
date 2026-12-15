import { useEffect, useState } from 'react'

const MOBILE_BREAKPOINT = 768
const PANEL_PUSH_BREAKPOINT = 1280

/** هوک عمومی media-query؛ بعد از mount با مقدار واقعی sync می‌شود. */
function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    mql.addEventListener('change', onChange)
    onChange()
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

/** true زمانی که عرض viewport کمتر از 768px باشد (منوی اصلی روی موبایل). */
export function useIsMobile() {
  return useMediaQuery(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
}

/**
 * پنل جزئیات چپ زیر 1280px به‌جای push کردن محتوا باید overlay (Sheet) شود؛
 * با سایدبار راست (240px) + پنل (384px)، push فقط از xl به بالا جا می‌گیرد.
 */
export function useIsPanelOverlay() {
  return useMediaQuery(`(max-width: ${PANEL_PUSH_BREAKPOINT - 1}px)`)
}
