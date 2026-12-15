import { apiFetch } from '@/services/http'
import type { AuthUser, LoginInput } from '@/types'

export async function login(input: LoginInput): Promise<{ token: string; user: AuthUser }> {
  const res = await apiFetch<any>('accounts/login/', {
    method: 'POST',
    body: { identifier: input.email, password: input.password },
    skipAuth: true,
  })

  if (!res.user?.is_staff && !res.user?.is_superuser) {
    throw new Error('شما دسترسی مدیر به پنل ادمین ندارید.')
  }

  return {
    token: res.access,
    user: {
      id: res.user.id,
      email: res.user.email || res.user.phone,
      name: res.user.full_name || res.user.phone,
      role: res.user.is_superuser ? 'superuser' : 'admin',
      isStaff: Boolean(res.user.is_staff),
      isSuperuser: Boolean(res.user.is_superuser),
    },
  }
}

export async function getProfile(): Promise<AuthUser> {
  const u = await apiFetch<any>('accounts/me/')
  return {
    id: u.id,
    email: u.email || u.phone,
    name: u.full_name || u.phone,
    role: u.is_superuser ? 'superuser' : 'admin',
    isStaff: Boolean(u.is_staff),
    isSuperuser: Boolean(u.is_superuser),
  }
}
