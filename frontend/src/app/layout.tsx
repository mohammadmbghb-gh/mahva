import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { StoreProvider } from '@/context/StoreContext'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { apiRequest, type CategoryNode } from '@/lib/api'

const vazirmatn = localFont({
  src: [
    { path: './fonts/Vazirmatn-Thin.woff2', weight: '100', style: 'normal' },
    { path: './fonts/Vazirmatn-ExtraLight.woff2', weight: '200', style: 'normal' },
    { path: './fonts/Vazirmatn-Light.woff2', weight: '300', style: 'normal' },
    { path: './fonts/Vazirmatn-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/Vazirmatn-Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/Vazirmatn-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: './fonts/Vazirmatn-Bold.woff2', weight: '700', style: 'normal' },
    { path: './fonts/Vazirmatn-ExtraBold.woff2', weight: '800', style: 'normal' },
    { path: './fonts/Vazirmatn-Black.woff2', weight: '900', style: 'normal' },
  ],
  variable: '--font-vazirmatn',
  display: 'swap',
  fallback: ['Tahoma', 'Segoe UI', 'sans-serif'],
})

export const metadata: Metadata = {
  title: 'مَهوا | فروشگاه تخصصی لوازم آرایشی و مراقبت پوست',
  description: 'مرکز تخصصی خرید آنلاین لوازم آرایشی و مراقبت از پوست مهوا با ضمانت اصالت کالا و ارسال رایگان بالای ۳ میلیون تومان',
}

export const viewport: Viewport = {
  themeColor: '#3a6b5c',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await apiRequest<CategoryNode[]>('catalog/categories/', { revalidate: 300 }).catch(() => [])
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth" className={vazirmatn.variable}>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-[100] focus:rounded-xl focus:bg-[var(--mahva-primary)] focus:px-4 focus:py-2.5 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
        >
          پرش به محتوای اصلی
        </a>
        <StoreProvider>
          <Header initialCategories={categories} />
          <main id="main-content" tabIndex={-1} className="min-h-[65vh] outline-none">
            {children}
          </main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  )
}
