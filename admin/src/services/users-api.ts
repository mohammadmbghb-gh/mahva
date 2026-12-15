import { apiFetch } from '@/services/http'
import type { User, PaginatedResponse, PaginationParams } from '@/types'

let mockUsers: User[] = [
  {
    id: '1',
    name: 'علیرضا محمدی',
    email: 'alireza@example.com',
    phone: '09121234567',
    role: 'admin',
    status: 'active',
    createdAt: '1403/01/10',
    lastActive: 'هم‌اکنون آنلاین',
    bio: 'مدیر ارشد فنی و توسعه‌دهنده سیستم',
  },
  {
    id: '2',
    name: 'سارا رضایی',
    email: 'sara@example.com',
    phone: '09129876543',
    role: 'manager',
    status: 'active',
    createdAt: '1403/02/15',
    lastActive: '۲ ساعت پیش',
    bio: 'مدیر محصول و سرپرست تیم طراحی',
  },
  {
    id: '3',
    name: 'محمد حسینی',
    email: 'hosseini@example.com',
    phone: '09135554433',
    role: 'editor',
    status: 'pending',
    createdAt: '1403/05/20',
    lastActive: 'دیروز',
    bio: 'کارشناس ثبت محتوا و بررسی مستندات',
  },
  {
    id: '4',
    name: 'مریم کمالی',
    email: 'kamali@example.com',
    phone: '09351112233',
    role: 'viewer',
    status: 'inactive',
    createdAt: '1403/04/01',
    lastActive: '۱ هفته پیش',
    bio: 'حسابدار و ناظر مالی پروژه',
  },
]

export async function getUsers(params?: PaginationParams): Promise<PaginatedResponse<User>> {
  try {
    const query = new URLSearchParams()
    if (params?.page) query.set('page', String(params.page))
    if (params?.pageSize) query.set('page_size', String(params.pageSize))
    if (params?.search) query.set('search', params.search)
    return await apiFetch<PaginatedResponse<User>>(`users/?${query.toString()}`)
  } catch {
    let filtered = [...mockUsers]
    if (params?.search) {
      const q = params.search.trim().toLowerCase()
      filtered = filtered.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
      )
    }
    const page = params?.page ?? 1
    const pageSize = params?.pageSize ?? 10
    const start = (page - 1) * pageSize
    return {
      items: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
      totalPages: Math.ceil(filtered.length / pageSize),
    }
  }
}

export async function getUser(id: string): Promise<User> {
  try {
    return await apiFetch<User>(`users/${id}/`)
  } catch {
    const found = mockUsers.find((u) => u.id === id)
    if (!found) throw new Error('کاربر یافت نشد')
    return found
  }
}

export async function createUser(data: Omit<User, 'id' | 'createdAt'>): Promise<User> {
  try {
    return await apiFetch<User>('users/', { method: 'POST', body: data })
  } catch {
    const newUser: User = {
      ...data,
      id: String(Date.now()),
      createdAt: new Date().toLocaleDateString('fa-IR'),
    }
    mockUsers = [newUser, ...mockUsers]
    return newUser
  }
}

export async function updateUser(id: string, data: Partial<User>): Promise<User> {
  try {
    return await apiFetch<User>(`users/${id}/`, { method: 'PUT', body: data })
  } catch {
    const idx = mockUsers.findIndex((u) => u.id === id)
    if (idx === -1) throw new Error('کاربر یافت نشد')
    mockUsers[idx] = { ...mockUsers[idx], ...data }
    return mockUsers[idx]
  }
}

export async function deleteUser(id: string): Promise<void> {
  try {
    await apiFetch(`users/${id}/`, { method: 'DELETE' })
  } catch {
    mockUsers = mockUsers.filter((u) => u.id !== id)
  }
}
