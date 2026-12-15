import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/use-auth'

/* ──────────────────────────────────────────────────────────────────────────
 * گاردِ روتر — تا وقتی کاربر وارد نشده، هیچ محتوای محافظت‌شده‌ای رندر نمی‌شود و
 * مسیر فعلی به /login هدایت می‌شود. مسیر مقصد در state.from نگه‌داری می‌شود تا
 * پس از لاگین موفق به همان‌جا بازگردیم.
 * ────────────────────────────────────────────────────────────────────────── */
export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <>{children}</>
}
