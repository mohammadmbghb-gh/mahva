'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Clock, Sparkles } from 'lucide-react'
import { apiRequest, type BrandItem, type ProductSummary } from '@/lib/api'
import { useStore } from '@/context/StoreContext'
import { ProductCard } from './ProductCard'

const HERO_SLIDES = [
  {
    image: '/media/mahva/banners/hero-skincare.webp',
    badge: 'روتین تخصصی مراقبت پوست',
    title: 'زیبایی طبیعی و سلامت پوست با برندهای اصل در مهوا',
    subtitle: 'سرم‌های درمانی، ضدآفتاب‌های سبک و آبرسان‌های تخصصی متناسب با نوع پوست شما',
    ctaText: 'مشاهده محصولات مراقبت پوست',
    ctaHref: '/category/skincare',
  },
  {
    image: '/media/mahva/banners/hero-makeup.webp',
    badge: 'کالکشن آرایشی جدید',
    title: 'رنگ‌های اصیل و ماندگار برای آرایش صورت و لب',
    subtitle: 'ارسال رایگان به سراسر کشور برای سفارش‌های بالای ۳ میلیون تومان',
    ctaText: 'مشاهده لوازم آرایشی',
    ctaHref: '/category/makeup',
  },
]

const QUICK_CATS = [
  { name: 'سرم پوستی', slug: 'serums', img: '/media/mahva/products/serum.webp' },
  { name: 'ضد آفتاب', slug: 'sunscreens', img: '/media/mahva/products/cleanser.webp' },
  { name: 'کرم و آبرسان', slug: 'moisturizers', img: '/media/mahva/products/moisturizer.webp' },
  { name: 'شوینده صورت', slug: 'cleansers', img: '/media/mahva/products/cleanser.webp' },
  { name: 'آرایش لب', slug: 'lip-makeup', img: '/media/mahva/products/lipstick.webp' },
  { name: 'پنکک و آرایش صورت', slug: 'face-makeup', img: '/media/mahva/products/compact.webp' },
  { name: 'ابزار آرایشی', slug: 'makeup-tools', img: '/media/mahva/products/brush.webp' },
  { name: 'عطر و اسپری', slug: 'fragrance', img: '/media/mahva/products/vitamin-c.webp' },
]

const SKIN_CARDS = [
  { code: 'oily', name: 'پوست چرب و مستعد جوش', desc: 'کنترل سبوم، مات‌کننده و غیرکومدوژنیک', color: 'bg-[#E4EDE9] text-[#2A5145]' },
  { code: 'dry', name: 'پوست خشک و کم‌آب', desc: 'آبرسانی عمیق، سرامید و هیالورونیک اسید', color: 'bg-[#F8EAE3] text-[#8E4E38]' },
  { code: 'combination', name: 'پوست مختلط', desc: 'تعادل ناحیه T و رطوبت‌رسانی سبک', color: 'bg-[#ECEFF4] text-[#334155]' },
  { code: 'sensitive', name: 'پوست حساس و ملتهب', desc: 'فرمولاسیون آرام‌بخش و فاقد عطر', color: 'bg-[#F4ECEF] text-[#6B3B4E]' },
  { code: 'normal', name: 'پوست نرمال', desc: 'حفظ شفافیت، ضدآفتاب و آنتی‌اکسیدان روزانه', color: 'bg-[#EEF3EF] text-[#3A6B5C]' },
]

export function HomeClient({
  specialOffers,
  bestsellers,
  skincareProducts,
  brands,
}: {
  specialOffers: ProductSummary[]
  bestsellers: ProductSummary[]
  skincareProducts: ProductSummary[]
  brands: BrandItem[]
}) {
  const { user, token } = useStore()
  const [slide, setSlide] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 24 * 60 + 18)
  const [personalized, setPersonalized] = useState<ProductSummary[]>([])

  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 6000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const t = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!user || user.skin_type === 'unknown') return
    apiRequest<{ results: ProductSummary[] }>('catalog/recommendations/', { token })
      .then((res) => setPersonalized(res.results.slice(0, 4)))
      .catch(() => {})
  }, [user, token])

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0')
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')
  const cur = HERO_SLIDES[slide]

  return (
    <div className="space-y-10 pb-6">
      {/* 1. Hero Slider (الهام از اسلایدر تمام‌عرض انتخاب سنتر) */}
      <section className="mx-auto max-w-7xl px-4 pt-4">
        <div className="relative overflow-hidden rounded-3xl border border-[var(--mahva-border)] bg-[var(--mahva-surface)]">
          <div className="relative h-[300px] sm:h-[390px] lg:h-[440px] w-full">
            <img
              src={cur.image}
              alt={cur.title}
              className="h-full w-full object-cover transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#1c2522]/80 via-[#1c2522]/45 to-transparent" />
            <div className="absolute inset-0 flex items-center px-6 sm:px-12">
              <div className="max-w-lg space-y-3 text-white">
                <span className="inline-block rounded-full bg-[var(--mahva-accent)] px-3 py-1 text-[11px] font-bold text-[#1c2522]">
                  {cur.badge}
                </span>
                <h1 className="text-xl font-black leading-8 sm:text-3xl sm:leading-10">
                  {cur.title}
                </h1>
                <p className="text-xs leading-6 text-white/90 sm:text-sm">
                  {cur.subtitle}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    href={cur.ctaHref}
                    className="rounded-xl bg-[var(--mahva-primary)] px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-[var(--mahva-primary-dark)]"
                  >
                    {cur.ctaText}
                  </Link>
                  <Link
                    href="/products?special_offer=true"
                    className="rounded-xl bg-white/90 px-4 py-2.5 text-xs font-bold text-[var(--mahva-text)] hover:bg-white"
                  >
                    تخفیف‌های شگفت‌انگیز
                  </Link>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-[var(--mahva-text)] hover:bg-white cursor-pointer"
              aria-label="قبلی"
            >
              <ChevronRight className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-[var(--mahva-text)] hover:bg-white cursor-pointer"
              aria-label="بعدی"
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Quick Categories Strip */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
          {QUICK_CATS.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group flex flex-col items-center gap-2 rounded-2xl border border-[var(--mahva-border)] bg-white p-2.5 text-center transition hover:border-[var(--mahva-primary)] hover:shadow-sm"
            >
              <div className="size-14 sm:size-16 overflow-hidden rounded-xl bg-[var(--mahva-surface)]">
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              </div>
              <span className="text-[11px] font-bold text-[var(--mahva-text)] group-hover:text-[var(--mahva-primary)]">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Personalized Recommendations (اگر کاربر نوع پوست ثبت کرده باشد) */}
      {personalized.length > 0 && user && (
        <section className="mx-auto max-w-7xl px-4">
          <div className="rounded-3xl border border-[var(--mahva-primary)]/25 bg-[var(--mahva-primary-light)]/50 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-[var(--mahva-primary)]" />
                <h2 className="text-base font-black text-[var(--mahva-primary-dark)]">
                  پیشنهاد اختصاصی مهوا برای {user.skin_type_display} شما
                </h2>
              </div>
              <Link href={`/products?skin_type=${user.skin_type}`} className="text-xs font-bold text-[var(--mahva-primary)] hover:underline">
                مشاهده همه موارد متناسب ←
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {personalized.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Amazing / Special Offers (بخش شگفت‌انگیزها مشابه suggestion انتخاب سنتر) */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="rounded-3xl bg-[var(--mahva-primary)] p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-white">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-black sm:text-xl">شگفت‌انگیزهای مهوا</h2>
              <div className="flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1 text-xs font-bold" dir="ltr">
                <Clock className="size-3.5" />
                <span>{hrs}:{mins}:{secs}</span>
              </div>
            </div>
            <Link href="/products?special_offer=true" className="text-xs font-bold text-[var(--mahva-accent)] hover:underline">
              مشاهده همه تخفیف‌ها ←
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {specialOffers.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Dual Promo Banners */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link href="/category/serums" className="group relative overflow-hidden rounded-3xl border border-[var(--mahva-border)] h-48 sm:h-56">
            <img src="/media/mahva/banners/promo-skincare.webp" alt="سرم و مراقبت پوست" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-l from-[#1c2522]/75 via-[#1c2522]/30 to-transparent p-6 flex flex-col justify-center text-white">
              <span className="text-xs font-bold text-[var(--mahva-accent)]">تخصصی مراقبت صورت</span>
              <h3 className="mt-1 text-lg font-black">سرم‌های نیاسینامید و ویتامین C</h3>
              <span className="mt-3 inline-block w-fit rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[var(--mahva-primary)]">خرید آنلاین</span>
            </div>
          </Link>
          <Link href="/category/makeup" className="group relative overflow-hidden rounded-3xl border border-[var(--mahva-border)] h-48 sm:h-56">
            <img src="/media/mahva/banners/promo-makeup.webp" alt="آرایش صورت و لب" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-l from-[#1c2522]/75 via-[#1c2522]/30 to-transparent p-6 flex flex-col justify-center text-white">
              <span className="text-xs font-bold text-[var(--mahva-accent)]">آرایش سبک و مخملی</span>
              <h3 className="mt-1 text-lg font-black">رژلب‌های مات، پنکک و براش حرفه‌ای</h3>
              <span className="mt-3 inline-block w-fit rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[var(--mahva-primary)]">مشاهده محصولات</span>
            </div>
          </Link>
        </div>
      </section>

      {/* 6. Skin Type Selector */}
      <section className="mx-auto max-w-7xl px-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-[var(--mahva-text)]">انتخاب محصول بر اساس نوع پوست</h2>
            <p className="text-xs text-[var(--mahva-muted)]">نوع پوست خود را انتخاب کنید تا دقیق‌ترین محصولات به شما نمایش داده شود</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SKIN_CARDS.map((sc) => (
            <Link
              key={sc.code}
              href={`/products?skin_type=${sc.code}`}
              className={`rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-sm ${sc.color}`}
            >
              <div className="text-xs font-black">{sc.name}</div>
              <p className="mt-1 text-[11px] opacity-80 leading-5">{sc.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Bestsellers (پرفروش‌ترین کالاها در مهوا) */}
      <section className="mx-auto max-w-7xl px-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-[var(--mahva-text)]">پرفروش‌ترین کالاها در مهوا</h2>
          <Link href="/products?ordering=bestseller" className="text-xs font-bold text-[var(--mahva-primary)] hover:underline">
            مشاهده همه ←
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {bestsellers.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 8. Popular Brands Strip (برندهای پرمخاطب) */}
      <section className="mx-auto max-w-7xl px-4 space-y-3">
        <h2 className="text-lg font-black text-[var(--mahva-text)]">برندهای پرمخاطب</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {brands.map((b) => (
            <Link
              key={b.id}
              href={`/products?brand=${b.slug}`}
              className="flex flex-col items-center justify-center rounded-2xl border border-[var(--mahva-border)] bg-white px-3 py-4 text-center transition hover:border-[var(--mahva-primary)] hover:shadow-sm"
            >
              <span className="text-xs font-black text-[var(--mahva-primary)]">{b.name}</span>
              <span className="mt-1 text-[10px] text-[var(--mahva-muted)]">{b.country}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 9. Skincare Showcase */}
      <section className="mx-auto max-w-7xl px-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-[var(--mahva-text)]">تخصصی مراقبت پوست</h2>
          <Link href="/category/skincare" className="text-xs font-bold text-[var(--mahva-primary)] hover:underline">
            همه محصولات مراقبت پوست ←
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {skincareProducts.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 10. Routine Guide / Blog Strip (مثل بخش blog انتخاب سنتر) */}
      <section className="mx-auto max-w-7xl px-4 space-y-4">
        <h2 className="text-lg font-black text-[var(--mahva-text)]">راهنمای روتین پوست و زیبایی مهوا</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              title: 'ترتیب صحیح روتین پوستی صبح و شب',
              desc: 'شوینده ملایم، سرم تخصصی متناسب با نیاز پوست، مرطوب‌کننده و ضدآفتاب با SPF مناسب.',
              href: '/category/skincare',
            },
            {
              title: 'چطور کرم‌پودر و پنکک مناسب پوست چرب انتخاب کنیم؟',
              desc: 'به دنبال فرمولاسیون فاقد چربی (Oil-Free) و مات‌کننده باشید تا منافذ بسته نشوند.',
              href: '/products?skin_type=oily',
            },
            {
              title: 'تفاوت سرم نیاسینامید و ویتامین C چیست؟',
              desc: 'نیاسینامید چربی و منافذ را کنترل می‌کند؛ ویتامین C شفافیت و محافظت آنتی‌اکسیدانی می‌دهد.',
              href: '/category/serums',
            },
          ].map((article) => (
            <Link
              key={article.title}
              href={article.href}
              className="rounded-2xl border border-[var(--mahva-border)] bg-white p-5 space-y-2 transition hover:border-[var(--mahva-primary)] hover:shadow-sm"
            >
              <div className="text-sm font-black text-[var(--mahva-text)]">{article.title}</div>
              <p className="text-xs leading-6 text-[var(--mahva-muted)]">{article.desc}</p>
              <span className="inline-block text-xs font-bold text-[var(--mahva-primary)]">مشاهده محصولات مرتبط ←</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
