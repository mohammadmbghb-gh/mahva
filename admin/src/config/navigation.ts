import type { IconName } from '@/icons'

export interface NavItemConfig {
  title: string
  to?: string
  icon: IconName
  badge?: string
  soon?: boolean
}

export interface NavGroupConfig {
  title: string
  items: NavItemConfig[]
}

export const navigationConfig: NavGroupConfig[] = [
  {
    title: 'مدیریت فروشگاه مهوا',
    items: [
      { title: 'داشبورد', to: '/', icon: 'home' },
      { title: 'سفارش‌ها', to: '/orders', icon: 'file' },
      { title: 'محصولات', to: '/products', icon: 'grid' },
      { title: 'دسته‌بندی و برندها', to: '/categories', icon: 'folder' },
    ],
  },
  {
    title: 'مشتریان و بازاریابی',
    items: [
      { title: 'کاربران و مشتریان', to: '/users', icon: 'users' },
      { title: 'تخفیف و ارسال', to: '/coupons', icon: 'tag' },
      { title: 'نظرات مشتریان', to: '/reviews', icon: 'bell' },
      { title: 'تنظیمات پنل', to: '/settings', icon: 'settings' },
    ],
  },
]
