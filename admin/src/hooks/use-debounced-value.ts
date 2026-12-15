import { useEffect, useState } from 'react'

/**
 * مقدارِ debounce‌شده — تا `delay` میلی‌ثانیه پس از آخرین تغییر `value` ثابت
 * می‌ماند. برای جلوگیری از اجرای Query در هر ضربهٔ کیبورد در Search-as-you-type.
 */
export function useDebouncedValue<T>(value: T, delay = 200): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])

  return debounced
}
