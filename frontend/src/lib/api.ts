export interface CategoryNode {
  id: number
  name: string
  slug: string
  parent: number | null
  icon: string
  image_url: string
  is_featured: boolean
  sort_order: number
  products_count: number
  children: CategoryNode[]
}

export interface BrandItem {
  id: number
  name: string
  slug: string
  country: string
  logo_url: string
  is_featured: boolean
}

export interface ProductVariant {
  id: number
  title: string
  color_name: string
  color_hex: string
  volume: string
  sku: string
  price: number
  discount_price: number | null
  effective_price: number
  discount_percent: number
  stock: number
  is_default: boolean
}

export interface SkinTag {
  id: number
  code?: string
  name: string
  slug: string
}

export interface ProductReview {
  id: number
  user_name: string
  rating: number
  skin_type: string
  comment: string
  created_at: string
}

export interface ProductSummary {
  id: number
  title: string
  slug: string
  category: number
  category_name: string
  category_slug: string
  brand: number
  brand_name: string
  brand_slug: string
  brand_country?: string
  short_description: string
  texture: string
  expiry_date?: string
  is_featured: boolean
  is_special_offer: boolean
  sales_count: number
  primary_image: string
  default_variant: ProductVariant | null
  variants: ProductVariant[]
  skin_types: SkinTag[]
  concerns: SkinTag[]
  rating_avg: number
  reviews_count: number
  is_wishlisted: boolean
}

export interface ProductDetail extends ProductSummary {
  description: string
  ingredients: string
  how_to_use: string
  texture_display: string
  images: { id: number; image_url: string; alt_text: string; is_primary: boolean }[]
  reviews: ProductReview[]
  related_products: ProductSummary[]
}

export interface UserProfile {
  id: number
  phone: string
  email: string | null
  full_name: string
  skin_type: string
  skin_type_display: string
  is_staff: boolean
  orders_count: number
  wishlist_count: number
  addresses_count: number
}

export interface UserAddress {
  id: number
  title: string
  recipient_name: string
  phone: string
  province: string
  city: string
  postal_address: string
  postal_code: string
  is_default: boolean
}

export interface OrderRecord {
  id: number
  order_number: string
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
  status: string
  status_display: string
  payment_ref: string
  paid_at: string | null
  created_at: string
  items: {
    id: number
    product_title: string
    variant_title: string
    image_url: string
    unit_price: number
    quantity: number
    line_total: number
  }[]
}

export interface FilterMetadata {
  skin_types: SkinTag[]
  concerns: SkinTag[]
  textures: { value: string; label: string }[]
}

const getBase = () => {
  if (typeof window === 'undefined') {
    return (process.env.BACKEND_URL || 'http://127.0.0.1:8000') + '/api'
  }
  return '/api'
}

export function formatToman(amount: number | undefined | null): string {
  return `${Number(amount || 0).toLocaleString('fa-IR')} تومان`
}

export async function apiRequest<T = any>(
  path: string,
  options: {
    method?: string
    body?: unknown
    token?: string | null
    cache?: RequestCache
    revalidate?: number | false
  } = {}
): Promise<T> {
  const { method = 'GET', body, token, cache, revalidate } = options
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers['Authorization'] = `Bearer ${token}`

  const fetchInit: RequestInit & { next?: { revalidate: number | false } } = {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }
  if (typeof window === 'undefined' && revalidate !== undefined) {
    fetchInit.next = { revalidate }
  } else {
    fetchInit.cache = cache ?? 'no-store'
  }

  const res = await fetch(`${getBase()}/${path.replace(/^\//, '')}`, fetchInit)

  const text = await res.text()
  const data = text ? JSON.parse(text) : null

  if (!res.ok) {
    const msg =
      data?.detail ||
      (typeof data === 'object' && data ? Object.values(data).flat()[0] : null) ||
      `خطای ارتباط با سرور (${res.status})`
    throw new Error(String(msg))
  }
  return data as T
}
