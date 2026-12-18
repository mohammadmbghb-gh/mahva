import { apiFetch } from '@/services/http'

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface AdminCategory {
  id: number
  name: string
  slug: string
  parent: number | null
  image_url: string
  is_featured: boolean
  sort_order: number
  products_count: number
  children?: AdminCategory[]
}

export interface AdminBrand {
  id: number
  name: string
  slug: string
  country: string
  logo_url: string
  is_featured: boolean
}

export interface AdminVariant {
  id?: number
  title: string
  color_name?: string
  color_hex?: string
  volume?: string
  sku: string
  price: number
  discount_price?: number | null
  effective_price?: number
  discount_percent?: number
  stock: number
  is_default: boolean
}

export interface AdminProductImage {
  id?: number
  image_url: string
  alt_text?: string
  is_primary: boolean
}

export interface AdminProduct {
  id: number
  title: string
  slug: string
  category: number
  category_name: string
  brand: number
  brand_name: string
  short_description: string
  description: string
  ingredients: string
  how_to_use: string
  expiry_date?: string
  texture: string
  skin_types: number[]
  concerns: number[]
  is_featured: boolean
  is_special_offer: boolean
  is_active: boolean
  sales_count: number
  created_at: string
  variants: AdminVariant[]
  images: AdminProductImage[]
}

export interface AdminOrderItem {
  id: number
  product_title: string
  variant_title: string
  image_url: string
  unit_price: number
  quantity: number
  line_total: number
}

export interface AdminOrder {
  id: number
  order_number: string
  user: number
  user_phone: string
  user_name: string
  recipient_name: string
  recipient_phone: string
  province: string
  city: string
  postal_address: string
  postal_code: string
  subtotal: number
  discount_amount: number
  coupon_code: string
  shipping_cost: number
  total_amount: number
  status: 'pending_payment' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  status_display: string
  payment_ref: string
  paid_at: string | null
  created_at: string
  items: AdminOrderItem[]
}

export interface AdminUserRecord {
  id: number
  phone: string
  email: string | null
  full_name: string
  skin_type: string
  skin_type_display: string
  is_staff: boolean
  is_superuser: boolean
  is_active: boolean
  date_joined: string
  orders_count: number
  total_spent: number
}

export interface AdminCoupon {
  id: number
  code: string
  discount_percent: number
  max_discount: number | null
  min_order_amount: number
  is_active: boolean
  expires_at: string | null
}

export interface AdminReview {
  id: number
  product: number
  product_title: string
  user_phone: string
  user_name: string
  rating: number
  skin_type: string
  comment: string
  is_approved: boolean
  created_at: string
}

export interface StoreSettings {
  free_shipping_threshold: number
  shipping_flat_cost: number
}

export interface DashboardStats {
  kpis: {
    total_revenue: number
    orders_count: number
    pending_orders_count: number
    users_count: number
    products_count: number
    low_stock_count: number
  }
  recent_orders: AdminOrder[]
  status_breakdown: { status: string; count: number }[]
  top_products: { id: number; title: string; slug: string; sales_count: number }[]
  categories_summary: { id: number; name: string; products_total: number }[]
}

export const formatToman = (n: number) => `${Number(n || 0).toLocaleString('fa-IR')} تومان`

export const fetchDashboardStats = () => apiFetch<DashboardStats>('admin/dashboard/')

export const fetchAdminOrders = (search = '', status = '') => {
  const qs = new URLSearchParams()
  if (search) qs.set('search', search)
  if (status) qs.set('status', status)
  return apiFetch<Paginated<AdminOrder>>(`admin/orders/?${qs.toString()}`)
}
export const updateOrderStatus = (id: number, status: string) =>
  apiFetch<AdminOrder>(`admin/orders/${id}/`, { method: 'PATCH', body: { status } })

export const fetchAdminProducts = (search = '') => {
  const qs = new URLSearchParams()
  if (search) qs.set('search', search)
  return apiFetch<Paginated<AdminProduct>>(`admin/products/?${qs.toString()}`)
}
export const createAdminProduct = (body: Record<string, unknown>) =>
  apiFetch<AdminProduct>('admin/products/', { method: 'POST', body })
export const updateAdminProduct = (id: number, body: Record<string, unknown>) =>
  apiFetch<AdminProduct>(`admin/products/${id}/`, { method: 'PATCH', body })
export const deleteAdminProduct = (id: number) =>
  apiFetch<void>(`admin/products/${id}/`, { method: 'DELETE' })

export const fetchAdminCategories = () => apiFetch<AdminCategory[]>('admin/categories/')
export const createAdminCategory = (body: Record<string, unknown>) =>
  apiFetch<AdminCategory>('admin/categories/', { method: 'POST', body })
export const deleteAdminCategory = (id: number) =>
  apiFetch<void>(`admin/categories/${id}/`, { method: 'DELETE' })

export const fetchAdminBrands = () => apiFetch<AdminBrand[]>('admin/brands/')
export const createAdminBrand = (body: Record<string, unknown>) =>
  apiFetch<AdminBrand>('admin/brands/', { method: 'POST', body })
export const deleteAdminBrand = (id: number) =>
  apiFetch<void>(`admin/brands/${id}/`, { method: 'DELETE' })

export const changeAdminPassword = (body: { current_password: string; new_password: string }) =>
  apiFetch<{ detail: string }>('accounts/change-password/', { method: 'POST', body })

export const fetchAdminUsers = (search = '') => {
  const qs = new URLSearchParams()
  if (search) qs.set('search', search)
  return apiFetch<Paginated<AdminUserRecord>>(`admin/users/?${qs.toString()}`)
}
export const createAdminUser = (body: Record<string, unknown>) =>
  apiFetch<AdminUserRecord>('admin/users/', { method: 'POST', body })
export const updateAdminUser = (id: number, body: Record<string, unknown>) =>
  apiFetch<AdminUserRecord>(`admin/users/${id}/`, { method: 'PATCH', body })
export const deleteAdminUser = (id: number) =>
  apiFetch<void>(`admin/users/${id}/`, { method: 'DELETE' })

export const fetchAdminCoupons = () => apiFetch<AdminCoupon[]>('admin/coupons/')
export const createAdminCoupon = (body: Record<string, unknown>) =>
  apiFetch<AdminCoupon>('admin/coupons/', { method: 'POST', body })
export const updateAdminCoupon = (id: number, body: Record<string, unknown>) =>
  apiFetch<AdminCoupon>(`admin/coupons/${id}/`, { method: 'PATCH', body })
export const deleteAdminCoupon = (id: number) =>
  apiFetch<void>(`admin/coupons/${id}/`, { method: 'DELETE' })

export const fetchStoreSettings = () => apiFetch<StoreSettings>('admin/store-settings/')
export const updateStoreSettings = (body: StoreSettings) =>
  apiFetch<StoreSettings>('admin/store-settings/', { method: 'PATCH', body })

export const fetchAdminReviews = () => apiFetch<Paginated<AdminReview>>('admin/reviews/')
export const updateAdminReview = (id: number, is_approved: boolean) =>
  apiFetch<AdminReview>(`admin/reviews/${id}/`, { method: 'PATCH', body: { is_approved } })
export const deleteAdminReview = (id: number) =>
  apiFetch<void>(`admin/reviews/${id}/`, { method: 'DELETE' })
