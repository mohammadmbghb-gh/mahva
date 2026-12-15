import type { Metadata } from 'next'
import './globals.css'
import { StoreProvider } from '@/context/StoreContext'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

export const metadata: Metadata = {
  title: 'مَهوا | فروشگاه تخصصی لوازم آرایشی و مراقبت پوست',
  description: 'مرکز تخصصی خرید آنلاین لوازم آرایشی و مراقبت از پوست مهوا با ضمانت اصالت کالا و ارسال رایگان بالای ۳ میلیون تومان',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <StoreProvider>
          <Header />
          <main className="min-h-[65vh]">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  )
}
