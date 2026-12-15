import * as React from 'react'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import NProgress from 'nprogress'

/* R3 — نوار پیشرفت روتینگ: گرادیان حسینیه، ۳px، بدون spinner (استایل در index.css) */
NProgress.configure({ showSpinner: false, trickleSpeed: 120, minimum: 0.12 })

/** با هر تغییر pathname نوار شروع می‌شود (به‌جز اولین رندر). */
export function RouteProgressStart() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    NProgress.start()
  }, [pathname])
  return null
}

/** بعد از mount صفحهٔ lazy، نوار تمام می‌شود. */
export function PageReady({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  useEffect(() => {
    NProgress.done()
  }, [pathname])
  return children
}
