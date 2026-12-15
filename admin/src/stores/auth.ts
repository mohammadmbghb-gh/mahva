import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser } from '@/types'

/* ──────────────────────────────────────────────────────────────────────────
 * استور احراز هویت داشبورد.
 *
 * با persist روی localStorage نگه‌داری می‌شود تا رفرشِ صفحه کاربر را خارج نکند.
 * چون localStorage همگام (sync) است، هیدریت در همان لحظهٔ ساخت استور انجام
 * می‌شود و هیچ «فلش»ی بین «واردنشده» و «واردشده» رخ نمی‌دهد.
 *
 * این استور تنها منبعِ حقیقتِ توکن است: http.ts برای تزریق هدر Authorization و
 * برای logout خودکار روی 401 مستقیماً از getState/setState آن استفاده می‌کند.
 * ────────────────────────────────────────────────────────────────────────── */

interface AuthState {
  token: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  /** ذخیرهٔ نتیجهٔ لاگین موفق (توکن + کاربر) */
  setAuth: (token: string, user: AuthUser) => void
  /** پاک‌کردن کامل احراز هویت (خروج یا 401) */
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      setAuth: (token, user) => set({ token, user, isAuthenticated: true }),
      clearAuth: () => set({ token: null, user: null, isAuthenticated: false }),
    }),
    {
      name: 'dashboard-auth',
      partialize: (s) => ({ token: s.token, user: s.user, isAuthenticated: s.isAuthenticated }),
    },
  ),
)
