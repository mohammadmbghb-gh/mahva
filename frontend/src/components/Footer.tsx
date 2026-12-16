import Link from 'next/link'
import { Award, CheckCircle2, Headphones, ShieldCheck, Truck } from 'lucide-react'
import { MahvaLogo } from './MahvaLogo'

export function Footer() {
  const trustBadges = [
    { icon: Headphones, title: 'مشاوره رایگان پوست', sub: 'انتخاب دقیق بر اساس نوع پوست' },
    { icon: ShieldCheck, title: 'ضمانت اصالت کالا', sub: 'عرضه محصولات اصل و دارای لیبل' },
    { icon: CheckCircle2, title: 'پرداخت امن آنلاین', sub: 'پیگیری لحظه‌ای وضعیت سفارش' },
    { icon: Award, title: 'اعتماد مشتریان', sub: 'تجربه خرید تخصصی زیبایی' },
    { icon: Truck, title: 'ارسال رایگان بالای ۳ میلیون', sub: 'ارسال سریع به سراسر کشور' },
  ]

  return (
    <footer className="mt-14 border-t border-[var(--mahva-border)] bg-[var(--mahva-bg)]">
      {/* 5 Trust Icons Row (الهام‌گرفته از فوتر انتخاب سنتر) */}
      <div className="border-b border-[var(--mahva-border)] bg-[var(--mahva-surface)]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:grid-cols-3 lg:grid-cols-5">
          {trustBadges.map((b) => (
            <div key={b.title} className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--mahva-primary-light)] text-[var(--mahva-primary)]">
                <b.icon className="size-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--mahva-text)]">{b.title}</div>
                <div className="text-[11px] text-[var(--mahva-muted)]">{b.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 md:grid-cols-12">
        <div className="md:col-span-5 space-y-4">
          <MahvaLogo />
          <p className="text-xs leading-6 text-[var(--mahva-muted)]">
            فروشگاه تخصصی لوازم آرایشی و مراقبت از پوست <strong>«مهوا»</strong> با تمرکز بر سلامت پوست، اصالت کالا و مشاوره متناسب با نوع پوست شما، بهترین برندهای مراقبت صورت، بدن و آرایش را در سریع‌ترین زمان به دست شما می‌رساند.
          </p>
          <div className="inline-flex items-center gap-2 rounded-xl bg-[var(--mahva-surface)] px-3 py-2 text-xs font-bold text-[var(--mahva-primary)]">
            <span>تلفن مشاوره و پشتیبانی:</span>
            <span dir="ltr" className="tabular-nums">021 - 91000000</span>
          </div>
        </div>

        <div className="md:col-span-2 space-y-2.5 text-xs">
          <div className="font-black text-[var(--mahva-text)]">دسته‌بندی‌های محبوب</div>
          <ul className="space-y-1.5 text-[var(--mahva-muted)]">
            <li><Link href="/category/skincare" className="inline-block py-0.5 hover:text-[var(--mahva-primary)]">مراقبت پوست</Link></li>
            <li><Link href="/category/serums" className="inline-block py-0.5 hover:text-[var(--mahva-primary)]">سرم و روغن‌های پوستی</Link></li>
            <li><Link href="/category/sunscreens" className="inline-block py-0.5 hover:text-[var(--mahva-primary)]">ضد آفتاب</Link></li>
            <li><Link href="/category/makeup" className="inline-block py-0.5 hover:text-[var(--mahva-primary)]">لوازم آرایشی</Link></li>
            <li><Link href="/category/fragrance" className="inline-block py-0.5 hover:text-[var(--mahva-primary)]">عطر و اسپری</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-2.5 text-xs">
          <div className="font-black text-[var(--mahva-text)]">خدمات مشتریان</div>
          <ul className="space-y-1.5 text-[var(--mahva-muted)]">
            <li><Link href="/panel" className="inline-block py-0.5 hover:text-[var(--mahva-primary)]">پنل کاربری و پیگیری خرید</Link></li>
            <li><Link href="/faq" className="inline-block py-0.5 hover:text-[var(--mahva-primary)]">سوالات متداول و شرایط ارسال</Link></li>
            <li><Link href="/about" className="inline-block py-0.5 hover:text-[var(--mahva-primary)]">درباره فروشگاه مهوا</Link></li>
            <li><Link href="/contact" className="inline-block py-0.5 hover:text-[var(--mahva-primary)]">تماس با ما</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <div className="rounded-2xl border border-[var(--mahva-border)] bg-[var(--mahva-surface)] p-4 space-y-2">
            <div className="text-xs font-bold text-[var(--mahva-primary)]">باشگاه مراقبت پوست مهوا</div>
            <p className="text-[11px] leading-5 text-[var(--mahva-muted)]">
              نوع پوست خود را در پنل کاربری ثبت کنید تا محصولات مناسب پوست شما پیشنهاد داده شود.
            </p>
            <Link
              href="/panel?tab=skin"
              className="inline-block rounded-xl bg-[var(--mahva-primary)] px-3.5 py-2 text-xs font-bold text-white hover:bg-[var(--mahva-primary-dark)]"
            >
              تنظیم نوع پوست من
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--mahva-border)] py-4 text-center text-[11px] text-[var(--mahva-muted)]">
        تمامی حقوق مادی و معنوی این فروشگاه متعلق به فروشگاه تخصصی لوازم آرایشی و مراقبت پوست <strong>مهوا</strong> است.
      </div>
    </footer>
  )
}
