export interface SiteConfig {
  name: string
  shortName: string
  description: string
  version: string
  logoText: string
  defaultTheme: 'dark' | 'light'
}

export const siteConfig: SiteConfig = {
  name: 'پنل مدیریت مهوا',
  shortName: 'مهوا ادمین',
  description: 'داشبورد اختصاصی مدیریت فروشگاه لوازم آرایشی و مراقبت پوست مهوا',
  version: '1.0.0',
  logoText: 'MAHVA',
  defaultTheme: 'dark',
}
