import { useCallback } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { login } from '@/services/auth'
import { useAuthStore } from '@/stores/auth'

/* ──────────────────────────────────────────────────────────────────────────
 * هوک‌های احراز هویت — پل بین React Query، استور Zustand و کامپوننت‌ها.
 * ────────────────────────────────────────────────────────────────────────── */

/** وضعیت احراز هویت + کاربر فعلی (از استور persist). */
export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return { user, isAuthenticated }
}

/**
 * mutation لاگین: روی موفقیت، توکن + کاربر را در استور (و localStorage) ذخیره
 * می‌کند. خطا را به فراخواننده می‌سپارد تا فرم پیام بک‌اند را نمایش دهد.
 */
export function useLoginMutation() {
  const setAuth = useAuthStore((s) => s.setAuth)
  return useMutation({
    mutationFn: login,
    onSuccess: ({ token, user }) => setAuth(token, user),
  })
}

/**
 * خروج: استور را پاک می‌کند و کل کش React Query را خالی می‌کند تا هیچ دادهٔ
 * کاربر قبلی باقی نماند.
 */
export function useLogout() {
  const clearAuth = useAuthStore((s) => s.clearAuth)
  const qc = useQueryClient()
  return useCallback(() => {
    clearAuth()
    qc.clear()
  }, [clearAuth, qc])
}
