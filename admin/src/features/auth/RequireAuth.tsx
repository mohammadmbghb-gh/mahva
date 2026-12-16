import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth, useLogout } from '@/features/auth/use-auth'
import { getProfile } from '@/services/auth'
import { useAuthStore } from '@/stores/auth'

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  const token = useAuthStore((s) => s.token)
  const setAuth = useAuthStore((s) => s.setAuth)
  const logout = useLogout()
  const location = useLocation()

  const { data: profile, isError } = useQuery({
    queryKey: ['mahva-admin-me', token],
    queryFn: getProfile,
    enabled: Boolean(isAuthenticated && token),
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    if (profile && token) {
      if (!profile.isStaff && !profile.isSuperuser) {
        logout()
      } else {
        setAuth(token, profile)
      }
    }
  }, [profile, token, setAuth, logout])

  useEffect(() => {
    if (isError && isAuthenticated) {
      logout()
    }
  }, [isError, isAuthenticated, logout])

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <>{children}</>
}
