/* ── احراز هویت (Auth) ── */

export interface AuthUser {
  id: number | string
  email: string
  name: string
  role?: string
  isStaff?: boolean
  isSuperuser?: boolean
}

export interface LoginInput {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: AuthUser
}

/* ── پاسخ‌های استاندارد سرور و صفحه‌بندی (Pagination & API) ── */

export interface PaginationParams {
  page?: number
  pageSize?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface ApiError {
  message: string
  statusCode: number
  errors?: Record<string, string[]>
}

/* ── مدل کاربر نمونه (User Entity) ── */

export type UserStatus = 'active' | 'inactive' | 'pending'
export type UserRole = 'admin' | 'manager' | 'editor' | 'viewer'

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: UserRole
  status: UserStatus
  avatar?: string | null
  createdAt: string
  lastActive?: string
  bio?: string
}

/* ── مدل آیتم نمونه (Sample CRUD Entity) ── */

export type ItemStatus = 'published' | 'draft' | 'archived'

export interface SampleItem {
  id: string
  title: string
  description?: string
  category: string
  status: ItemStatus
  price?: number
  createdAt: string
  updatedAt: string
  tags?: string[]
}
