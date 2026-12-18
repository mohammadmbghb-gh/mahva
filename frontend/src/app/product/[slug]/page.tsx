'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  CheckCircle2,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react'
import {
  apiRequest,
  formatToman,
  type ProductDetail,
  type ProductVariant,
} from '@/lib/api'
import { useStore } from '@/context/StoreContext'
import { ProductCard } from '@/components/ProductCard'

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>()
  const slug = params.slug
  const { addToCart, token, user, showToast } = useStore()

  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [activeImage, setActiveImage] = useState('')
  const [activeSection, setActiveSection] = useState<'section-intro' | 'section-specs' | 'section-reviews'>('section-intro')
  const [wishlisted, setWishlisted] = useState(false)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    setLoading(true)
    apiRequest<ProductDetail>(`catalog/products/${encodeURIComponent(slug)}/`, { token })
      .then((data) => {
        setProduct(data)
        setSelectedVariant(data.default_variant || data.variants[0] || null)
        setActiveImage(data.images[0]?.image_url || data.primary_image || '/media/mahva/products/serum.webp')
        setWishlisted(data.is_wishlisted)
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [slug, token])

  useEffect(() => {
    if (!product) return
    const ids = ['section-intro', 'section-specs', 'section-reviews'] as const
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id as (typeof ids)[number])
        }
      },
      { rootMargin: '-180px 0px -55% 0px', threshold: 0.05 },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [product])

  const scrollToSection = (id: 'section-intro' | 'section-specs' | 'section-reviews') => {
    setActiveSection(id)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleWishlist = async () => {
    if (!product) return
    if (!token) {
      showToast('برای افزودن به علاقه‌مندی‌ها ابتدا وارد حساب کاربری شوید.')
      return
    }
    try {
      const res = await apiRequest<{ wishlisted: boolean }>('catalog/wishlist/toggle/', {
        method: 'POST',
        body: { product_id: product.id },
        token,
      })
      setWishlisted(res.wishlisted)
      showToast(res.wishlisted ? 'به لیست علاقه‌مندی‌ها اضافه شد.' : 'از لیست علاقه‌مندی‌ها حذف شد.')
    } catch (err: any) {
      showToast(err.message)
    }
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!product || !token || !comment.trim()) return
    setSubmittingReview(true)
    try {
      const newRev = await apiRequest<any>(`catalog/products/${encodeURIComponent(product.slug)}/reviews/`, {
        method: 'POST',
        body: { rating, comment },
        token,
      })
      setProduct({ ...product, reviews: [newRev, ...product.reviews], reviews_count: product.reviews_count + 1 })
      setComment('')
      showToast('نظر شما با موفقیت ثبت شد.')
    } catch (err: any) {
      showToast(err.message)
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8" aria-busy="true">
        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[var(--mahva-border)] bg-white p-5 lg:grid-cols-12 animate-pulse">
          <div className="lg:col-span-5 aspect-square rounded-2xl bg-[var(--mahva-surface)]" />
          <div className="lg:col-span-4 space-y-4 py-2">
            <div className="h-5 w-32 rounded bg-[var(--mahva-surface)]" />
            <div className="h-7 w-3/4 rounded bg-[var(--mahva-surface)]" />
            <div className="h-4 w-1/2 rounded bg-[var(--mahva-surface)]" />
            <div className="h-20 w-full rounded bg-[var(--mahva-surface)]" />
          </div>
          <div className="lg:col-span-3 h-64 rounded-2xl bg-[var(--mahva-surface)]" />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center space-y-3">
        <h1 className="text-lg font-black">محصول مورد نظر یافت نشد</h1>
        <Link href="/products" className="inline-block rounded-xl bg-[var(--mahva-primary)] px-4 py-2 text-xs font-bold text-white">
          بازگشت به فروشگاه
        </Link>
      </div>
    )
  }

  const v = selectedVariant
  const hasDiscount = Boolean(v && v.discount_percent > 0)
  const galleryImages = product.images?.length
    ? product.images
    : [{ id: 0, image_url: product.primary_image || '/media/mahva/products/serum.webp', alt_text: product.title, is_primary: true }]

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 lg:pb-8 space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="مسیر راهنما" className="flex flex-wrap items-center gap-2 text-xs text-[var(--mahva-muted)]">
        <Link href="/" className="hover:text-[var(--mahva-primary)]">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/category/${product.category_slug}`} className="hover:text-[var(--mahva-primary)]">{product.category_name}</Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[var(--mahva-text)]">{product.title}</span>
      </nav>

      {/* Main Product Box */}
      <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[var(--mahva-border)] bg-white p-5 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-[var(--mahva-border)] bg-[var(--mahva-surface)]">
            <img
              src={activeImage}
              alt={product.title}
              width={600}
              height={600}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
            {hasDiscount && v && (
              <span className="absolute top-3 right-3 rounded-full bg-[var(--mahva-danger)] px-3 py-1 text-xs font-bold tabular-nums text-white">
                {v.discount_percent.toLocaleString('fa-IR')}٪ تخفیف
              </span>
            )}
          </div>
          {galleryImages.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {galleryImages.map((img, idx) => {
                const isSelected = activeImage === img.image_url
                return (
                  <button
                    key={img.id || idx}
                    type="button"
                    onClick={() => setActiveImage(img.image_url)}
                    aria-label={img.alt_text || `تصویر ${(idx + 1).toLocaleString('fa-IR')} محصول`}
                    aria-pressed={isSelected}
                    className={`size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-[var(--mahva-surface)] transition-colors cursor-pointer ${
                      isSelected ? 'border-[var(--mahva-primary)]' : 'border-[var(--mahva-border)] hover:border-[var(--mahva-primary)]/50'
                    }`}
                  >
                    <img
                      src={img.image_url}
                      alt={img.alt_text || product.title}
                      width={64}
                      height={64}
                      className="h-full w-full object-cover"
                    />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Info & Variants */}
        <div className="lg:col-span-4 space-y-4">
          <h1 className="text-lg font-black leading-7 text-[var(--mahva-text)]">{product.title}</h1>

          {product.concerns.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--mahva-muted)]">کاربرد:</span>
              {product.concerns.map((c) => (
                <span key={c.id} className="rounded-md border border-[var(--mahva-border)] px-2 py-0.5 text-[11px]">
                  {c.name}
                </span>
              ))}
            </div>
          )}

          {/* Skin Types */}
          {product.skin_types.length > 0 && (
            <div className="space-y-2 border-t border-[var(--mahva-border)] pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[var(--mahva-muted)]">مناسب برای:</span>
                {product.skin_types.map((st) => (
                  <span key={st.id} className="rounded-md bg-[var(--mahva-surface)] px-2 py-0.5 font-semibold text-[var(--mahva-primary)]">
                    {st.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Ordered Product Details: برند -> بافت -> حجم -> تاریخ انقضا -> کشور سازنده */}
          <div className="space-y-2.5 border-t border-[var(--mahva-border)] pt-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[var(--mahva-muted)]">برند:</span>
              <Link href={`/products?brand=${product.brand_slug}`} className="rounded-lg bg-[var(--mahva-primary-light)] px-2.5 py-0.5 font-bold text-[var(--mahva-primary)]">
                {product.brand_name}
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[var(--mahva-muted)]">بافت:</span>
              <span className="font-semibold text-[var(--mahva-text)]">{product.texture_display}</span>
            </div>

            {product.variants.length > 0 && !product.variants.some((x) => x.color_hex) && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[var(--mahva-muted)]">حجم:</span>
                  <span className="font-bold text-[var(--mahva-primary)]">{v?.title}</span>
                </div>
                {product.variants.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((item) => {
                      const active = v?.id === item.id
                      const itemOut = item.stock <= 0
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSelectedVariant(item)
                            setQty((q) => Math.max(1, Math.min(q, item.stock || 1)))
                          }}
                          aria-pressed={active}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors cursor-pointer ${
                            active
                              ? 'border-[var(--mahva-primary)] bg-[var(--mahva-primary-light)] font-bold text-[var(--mahva-primary)]'
                              : itemOut
                                ? 'border-[var(--mahva-border)] opacity-60 hover:border-[var(--mahva-primary)]'
                                : 'border-[var(--mahva-border)] hover:border-[var(--mahva-primary)]'
                          }`}
                        >
                          <span>{item.title}</span>
                          {itemOut && <span className="text-[10px] text-[var(--mahva-danger)]">(ناموجود)</span>}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-[var(--mahva-muted)]">تاریخ انقضا:</span>
              <span className="font-semibold text-[var(--mahva-text)] tabular-nums">
                {product.expiry_date || 'ثبت نشده'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[var(--mahva-muted)]">کشور سازنده:</span>
              <span className="font-semibold text-[var(--mahva-text)]">
                {product.brand_country || 'نامشخص'}
              </span>
            </div>

            {product.variants.some((x) => x.color_hex) && (
              <div className="space-y-2 border-t border-[var(--mahva-border)] pt-3">
                <div className="flex items-center gap-2">
                  <span className="text-[var(--mahva-muted)]">انتخاب رنگ / شید:</span>
                  <span className="font-bold text-[var(--mahva-primary)]">{v?.title}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((item) => {
                    const active = v?.id === item.id
                    const itemOut = item.stock <= 0
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariant(item)
                          setQty((q) => Math.max(1, Math.min(q, item.stock || 1)))
                        }}
                        aria-pressed={active}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--mahva-primary)] bg-[var(--mahva-primary-light)] font-bold text-[var(--mahva-primary)]'
                            : itemOut
                              ? 'border-[var(--mahva-border)] opacity-60 hover:border-[var(--mahva-primary)]'
                              : 'border-[var(--mahva-border)] hover:border-[var(--mahva-primary)]'
                        }`}
                      >
                        {item.color_hex && (
                          <span className="size-4 rounded-full border border-black/20" style={{ backgroundColor: item.color_hex }} />
                        )}
                        <span>{item.title}</span>
                        {itemOut && <span className="text-[10px] text-[var(--mahva-danger)]">(ناموجود)</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Buy Box (الهام از باکس خرید انتخاب سنتر) */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-[var(--mahva-border)] bg-[var(--mahva-surface)] p-4 space-y-4">
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[var(--mahva-primary)] font-semibold">
                <ShieldCheck className="size-4" />
                <span>ضمانت اصالت و سلامت فیزیکی کالا</span>
              </div>
              <div className="flex items-center gap-2 text-[var(--mahva-muted)]">
                <Truck className="size-4 text-[var(--mahva-primary)]" />
                <span>ارسال رایگان برای خرید بالای ۳ میلیون تومان</span>
              </div>
              <div className="flex items-center gap-2 text-[var(--mahva-muted)]">
                <CheckCircle2 className="size-4 text-[var(--mahva-primary)]" aria-hidden="true" />
                <span className="tabular-nums">
                  {v && v.stock > 0 ? `موجود در انبار مهوا (${v.stock.toLocaleString('fa-IR')} عدد)` : 'ناموجود'}
                </span>
              </div>
            </div>

            <div className="border-t border-[var(--mahva-border)] pt-3">
              {hasDiscount && v && (
                <div className="text-xs tabular-nums text-[var(--mahva-muted)] line-through">{formatToman(v.price)}</div>
              )}
              <div className="text-xl font-black tabular-nums text-[var(--mahva-primary)]">
                {v ? formatToman(v.effective_price) : 'ناموجود'}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl border border-[var(--mahva-border)] bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="کاهش تعداد"
                  className="px-3 py-2 text-sm font-bold cursor-pointer"
                >
                  -
                </button>
                <span className="px-2 text-xs font-bold tabular-nums">{qty.toLocaleString('fa-IR')}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(v?.stock || 1, q + 1))}
                  aria-label="افزایش تعداد"
                  className="px-3 py-2 text-sm font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                disabled={!v || v.stock <= 0}
                onClick={() => v && addToCart(product, v, qty)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--mahva-primary)] py-2.5 text-xs font-bold text-white hover:bg-[var(--mahva-primary-dark)] disabled:opacity-40 cursor-pointer"
              >
                <ShoppingBag className="size-4" />
                <span>افزودن به سبد خرید</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleWishlist}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2 text-xs font-semibold transition cursor-pointer ${
                wishlisted
                  ? 'border-rose-400 bg-rose-50 text-rose-600'
                  : 'border-[var(--mahva-border)] bg-white text-[var(--mahva-text)] hover:border-[var(--mahva-primary)]'
              }`}
            >
              <Heart className={`size-4 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{wishlisted ? 'موجود در علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stacked Product Details with Sticky Anchor Navigation */}
      <div className="rounded-3xl border border-[var(--mahva-border)] bg-white">
        <nav
          aria-label="بخش‌های توضیحات محصول"
          className="sticky top-[92px] lg:top-[140px] z-20 flex items-center gap-6 overflow-x-auto no-scrollbar rounded-t-3xl border-b border-[var(--mahva-border)] bg-white/95 px-6 backdrop-blur-xs"
        >
          {[
            { id: 'section-intro' as const, label: 'معرفی محصول' },
            { id: 'section-specs' as const, label: 'مشخصات' },
            {
              id: 'section-reviews' as const,
              label: `دیدگاه‌ها (${product.reviews.length.toLocaleString('fa-IR')})`,
            },
          ].map((navItem) => {
            const isActive = activeSection === navItem.id
            return (
              <button
                key={navItem.id}
                type="button"
                onClick={() => scrollToSection(navItem.id)}
                aria-current={isActive ? 'true' : undefined}
                className={`relative shrink-0 py-4 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'text-[var(--mahva-primary)]'
                    : 'text-[var(--mahva-muted)] hover:text-[var(--mahva-text)]'
                }`}
              >
                <span>{navItem.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-[var(--mahva-primary)]"
                  />
                )}
              </button>
            )
          })}
        </nav>

        <div className="divide-y divide-[var(--mahva-border)] px-6 py-2">
          {/* 1. معرفی محصول */}
          <section id="section-intro" className="scroll-mt-[156px] lg:scroll-mt-[204px] py-6 space-y-4">
            <h2 className="text-base sm:text-lg font-black text-[var(--mahva-text)]">
              {product.title}
            </h2>
            {product.short_description && (
              <p className="text-xs sm:text-[13px] leading-7 text-[var(--mahva-muted)]">
                {product.short_description}
              </p>
            )}
            <p className="text-xs sm:text-[13px] leading-8 text-[var(--mahva-text)] whitespace-pre-line">
              {product.description || product.short_description || 'توضیحات تکمیلی این محصول به‌زودی اضافه خواهد شد.'}
            </p>
            {product.how_to_use && (
              <div className="pt-2 space-y-2">
                <h3 className="text-sm font-black text-[var(--mahva-text)]">نحوه مصرف و راهنمای استفاده</h3>
                <p className="text-xs sm:text-[13px] leading-8 text-[var(--mahva-text)] whitespace-pre-line">
                  {product.how_to_use}
                </p>
              </div>
            )}
          </section>

          {/* 2. مشخصات */}
          <section id="section-specs" className="scroll-mt-[156px] lg:scroll-mt-[204px] py-6 space-y-4">
            <h2 className="text-base sm:text-lg font-black text-[var(--mahva-text)]">مشخصات محصول</h2>
            <dl className="divide-y divide-[var(--mahva-border)]/70 rounded-2xl border border-[var(--mahva-border)]/80 overflow-hidden text-xs sm:text-[13px]">
              {[
                { label: 'برند', value: product.brand_name },
                { label: 'دسته‌بندی', value: product.category_name },
                { label: 'بافت محصول', value: product.texture_display },
                {
                  label: 'مناسب برای نوع پوست',
                  value: product.skin_types.length > 0 ? product.skin_types.map((s) => s.name).join('، ') : 'همه انواع پوست',
                },
                {
                  label: 'نیاز و کاربرد پوستی',
                  value: product.concerns.length > 0 ? product.concerns.map((c) => c.name).join('، ') : 'مراقبت روزانه',
                },
                {
                  label: 'ترکیبات مؤثر',
                  value: product.ingredients || 'ترکیبات استاندارد و ایمن مورد تایید متخصصین پوست',
                },
                {
                  label: 'نحوه مصرف',
                  value: product.how_to_use || 'طبق دستورالعمل روی بسته‌بندی استفاده شود',
                },
                {
                  label: 'تنوع‌های موجود',
                  value: product.variants.length > 0 ? product.variants.map((item) => item.title).join('، ') : 'استاندارد',
                },
                ...(v?.sku ? [{ label: 'کد کالا (SKU)', value: v.sku, ltr: true }] : []),
              ].map((row) => (
                <div key={row.label} className="grid grid-cols-1 sm:grid-cols-12">
                  <dt className="bg-[var(--mahva-surface)]/80 px-4 py-3 font-bold text-[var(--mahva-muted)] sm:col-span-4">
                    {row.label}
                  </dt>
                  <dd
                    dir={row.ltr ? 'ltr' : undefined}
                    className={`px-4 py-3 leading-6 text-[var(--mahva-text)] sm:col-span-8 ${
                      row.ltr ? 'text-right font-mono text-xs' : ''
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* 3. دیدگاه‌ها */}
          <section id="section-reviews" className="scroll-mt-[156px] lg:scroll-mt-[204px] py-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-black text-[var(--mahva-text)]">
                دیدگاه‌های مشتریان ({product.reviews.length.toLocaleString('fa-IR')})
              </h2>
              {product.reviews_count > 0 && (
                <span className="flex items-center gap-1 text-xs font-bold tabular-nums text-amber-600">
                  <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                  میانگین امتیاز: {product.rating_avg.toLocaleString('fa-IR')} از ۵
                </span>
              )}
            </div>

            {user ? (
              <form onSubmit={handleReviewSubmit} className="rounded-2xl bg-[var(--mahva-surface)] p-4 space-y-3 text-xs">
                <div className="font-bold">ثبت دیدگاه جدید شما</div>
                <div className="flex items-center gap-3">
                  <label htmlFor="review-rating">امتیاز:</label>
                  <select
                    id="review-rating"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="rounded-lg border border-[var(--mahva-border)] bg-white px-2 py-1"
                  >
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n.toLocaleString('fa-IR')} ستاره</option>)}
                  </select>
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  aria-label="متن دیدگاه"
                  placeholder="تجربه خود از این محصول را بنویسید…"
                  rows={3}
                  required
                  className="w-full rounded-xl border border-[var(--mahva-border)] bg-white p-3 text-xs"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-xl bg-[var(--mahva-primary)] px-4 py-2 font-bold text-white cursor-pointer"
                >
                  {submittingReview ? 'در حال ثبت…' : 'ارسال دیدگاه'}
                </button>
              </form>
            ) : (
              <div className="rounded-xl bg-[var(--mahva-surface)] p-3.5 text-xs text-[var(--mahva-muted)]">
                برای ثبت دیدگاه ابتدا <Link href="/auth" className="font-bold text-[var(--mahva-primary)] underline">وارد حساب کاربری</Link> شوید.
              </div>
            )}

            <div className="space-y-3 text-xs">
              {product.reviews.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[var(--mahva-border)] py-6 text-center text-[var(--mahva-muted)]">
                  هنوز دیدگاهی برای این محصول ثبت نشده است.
                </p>
              ) : (
                product.reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-[var(--mahva-border)] p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[var(--mahva-text)]">{r.user_name}</span>
                        {r.skin_type && (
                          <span className="rounded bg-[var(--mahva-primary-light)] px-2 py-0.5 text-[10px] font-bold text-[var(--mahva-primary)]">
                            {r.skin_type}
                          </span>
                        )}
                      </div>
                      <span className="font-bold tabular-nums text-amber-500">{r.rating.toLocaleString('fa-IR')} ★</span>
                    </div>
                    <p className="leading-6 text-[var(--mahva-muted)]">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Related Products */}
      {product.related_products?.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-black">محصولات مشابه</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {product.related_products.slice(0, 4).map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </div>
      )}

      {/* Mobile Sticky Add-to-Cart Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--mahva-border)] bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            {hasDiscount && v && (
              <div className="text-[11px] tabular-nums text-[var(--mahva-muted)] line-through">{formatToman(v.price)}</div>
            )}
            <div className="text-sm font-black tabular-nums text-[var(--mahva-primary)]">
              {v ? formatToman(v.effective_price) : 'ناموجود'}
            </div>
          </div>
          <button
            type="button"
            disabled={!v || v.stock <= 0}
            onClick={() => v && addToCart(product, v, qty)}
            className="flex items-center justify-center gap-2 rounded-xl bg-[var(--mahva-primary)] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[var(--mahva-primary-dark)] disabled:opacity-40 cursor-pointer"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            <span>{!v || v.stock <= 0 ? 'ناموجود' : 'افزودن به سبد خرید'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
