import { apiFetch } from '@/services/http'
import type { SampleItem, PaginatedResponse, PaginationParams } from '@/types'

/* ──────────────────────────────────────────────────────────────────────────
 * سرویس نمونه CRUD برای استفاده به عنوان الگو در سایر بخش‌های پروژه
 * 
 * در صورتی که بک‌اند واقعی در دسترس نباشد، این سرویس با داده‌های شبیه‌سازی‌شده (Mock)
 * کار می‌کند تا ظاهر، مودال‌ها، فیلترها و جداول در محیط توسعه بدون قطعی کار کنند.
 * ────────────────────────────────────────────────────────────────────────── */

// داده‌های تستی محلی برای تست اولیه تمپلیت
let mockItems: SampleItem[] = [
  {
    id: 'item-1',
    title: 'سیستم گزارش‌گیری هوشمند',
    category: 'نرم‌افزار',
    status: 'published',
    price: 1500000,
    createdAt: '1403/06/15',
    updatedAt: '1403/06/20',
    description: 'ماژول استخراج خودکار گزارش‌های تحلیلی و اکسل برای مدیران ارشد',
    tags: ['گزارش', 'داشبورد', 'تحلیل'],
  },
  {
    id: 'item-2',
    title: 'درگاه پرداخت سپهر',
    category: 'مالی',
    status: 'published',
    price: 3200000,
    createdAt: '1403/06/10',
    updatedAt: '1403/06/18',
    description: 'اتصال خودکار به سوئیچ شاپرک با قابلیت تسویه آنی',
    tags: ['مالی', 'پرداخت', 'بانک'],
  },
  {
    id: 'item-3',
    title: 'سرویس اعلان‌های پیامکی',
    category: 'ارتباطات',
    status: 'draft',
    price: 850000,
    createdAt: '1403/06/05',
    updatedAt: '1403/06/12',
    description: 'ارسال پیامک‌های ورود دو مرحله‌ای و رویدادهای مهم سیستم',
    tags: ['پیامک', 'اعلان', 'امنیت'],
  },
  {
    id: 'item-4',
    title: 'اتصال به وب‌سرویس گمرک',
    category: 'لجستیک',
    status: 'archived',
    price: 4900000,
    createdAt: '1403/05/22',
    updatedAt: '1403/06/01',
    description: 'استعلام خودکار ترخیص کالا و کد رهگیری پستی',
    tags: ['گمرک', 'حمل‌ونقل'],
  },
  {
    id: 'item-5',
    title: 'پنل پشتیبانی تیکتینگ',
    category: 'پشتیبانی',
    status: 'published',
    price: 2100000,
    createdAt: '1403/06/18',
    updatedAt: '1403/06/21',
    description: 'سیستم ثبت و پیگیری درخواست‌های کاربران با امکان ضمیمه فایل',
    tags: ['پشتیبانی', 'تیکت', 'CRM'],
  },
]

export async function getSampleItems(params?: PaginationParams): Promise<PaginatedResponse<SampleItem>> {
  try {
    const query = new URLSearchParams()
    if (params?.page) query.set('page', String(params.page))
    if (params?.pageSize) query.set('page_size', String(params.pageSize))
    if (params?.search) query.set('search', params.search)
    
    return await apiFetch<PaginatedResponse<SampleItem>>(`items/?${query.toString()}`)
  } catch {
    // Fallback to mock data
    let filtered = [...mockItems]
    if (params?.search) {
      const q = params.search.trim().toLowerCase()
      filtered = filtered.filter(
        (it) => it.title.toLowerCase().includes(q) || it.category.toLowerCase().includes(q),
      )
    }
    const page = params?.page ?? 1
    const pageSize = params?.pageSize ?? 10
    const start = (page - 1) * pageSize
    const paged = filtered.slice(start, start + pageSize)

    return {
      items: paged,
      total: filtered.length,
      page,
      pageSize,
      totalPages: Math.ceil(filtered.length / pageSize),
    }
  }
}

export async function getSampleItem(id: string): Promise<SampleItem> {
  try {
    return await apiFetch<SampleItem>(`items/${id}/`)
  } catch {
    const found = mockItems.find((it) => it.id === id)
    if (!found) throw new Error('آیتم یافت نشد')
    return found
  }
}

export async function createSampleItem(data: Omit<SampleItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<SampleItem> {
  try {
    return await apiFetch<SampleItem>('items/', {
      method: 'POST',
      body: data,
    })
  } catch {
    const newItem: SampleItem = {
      ...data,
      id: `item-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('fa-IR'),
      updatedAt: new Date().toLocaleDateString('fa-IR'),
    }
    mockItems = [newItem, ...mockItems]
    return newItem
  }
}

export async function updateSampleItem(id: string, data: Partial<SampleItem>): Promise<SampleItem> {
  try {
    return await apiFetch<SampleItem>(`items/${id}/`, {
      method: 'PUT',
      body: data,
    })
  } catch {
    const idx = mockItems.findIndex((it) => it.id === id)
    if (idx === -1) throw new Error('آیتم یافت نشد')
    mockItems[idx] = {
      ...mockItems[idx],
      ...data,
      updatedAt: new Date().toLocaleDateString('fa-IR'),
    }
    return mockItems[idx]
  }
}

export async function deleteSampleItem(id: string): Promise<void> {
  try {
    await apiFetch(`items/${id}/`, { method: 'DELETE' })
  } catch {
    mockItems = mockItems.filter((it) => it.id !== id)
  }
}
