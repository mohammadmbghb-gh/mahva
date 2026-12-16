'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react'
import {
  apiRequest,
  type BrandItem,
  type FilterMetadata,
  type ProductSummary,
} from '@/lib/api'
import { ProductCard } from './ProductCard'

export function CatalogListing({
  categorySlug,
  pageTitle,
}: {
  categorySlug?: string
  pageTitle: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [products, setProducts] = useState<ProductSummary[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [brands, setBrands] = useState<BrandItem[]>([])
  const [meta, setMeta] = useState<FilterMetadata>({ skin_types: [], concerns: [], textures: [] })
  const [mobileFilters, setMobileFilters] = useState(false)

  const skinType = searchParams.get('skin_type') ?? ''
  const concern = searchParams.get('concern') ?? ''
  const brand = searchParams.get('brand') ?? ''
  const texture = searchParams.get('texture') ?? ''
  const inStock = searchParams.get('in_stock') === 'true'
  const specialOffer = searchParams.get('special_offer') === 'true'
  const ordering = searchParams.get('ordering') ?? 'newest'
  const search = searchParams.get('search') ?? ''
  const pageParam = Number(searchParams.get('page') ?? '1')
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1
  const pageSize = 24
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  useEffect(() => {
    if (!mobileFilters) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFilters(false)
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileFilters])

  useEffect(() => {
    Promise.all([
      apiRequest<BrandItem[]>('catalog/brands/'),
      apiRequest<FilterMetadata>('catalog/filters/'),
    ])
      .then(([b, f]) => {
        setBrands(b)
        setMeta(f)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const qs = new URLSearchParams()
    if (categorySlug) qs.set('category', categorySlug)
    if (skinType) qs.set('skin_type', skinType)
    if (concern) qs.set('concern', concern)
    if (brand) qs.set('brand', brand)
    if (texture) qs.set('texture', texture)
    if (inStock) qs.set('in_stock', 'true')
    if (specialOffer) qs.set('special_offer', 'true')
    if (ordering) qs.set('ordering', ordering)
    if (search) qs.set('search', search)
    if (page > 1) qs.set('page', String(page))

    apiRequest<{ count: number; results: ProductSummary[] }>(`catalog/products/?${qs.toString()}`)
      .then((res) => {
        setProducts(res.results)
        setTotal(res.count)
      })
      .catch(() => {
        setProducts([])
        setTotal(0)
      })
      .finally(() => setLoading(false))
  }, [categorySlug, skinType, concern, brand, texture, inStock, specialOffer, ordering, search, page])

  const updateParam = (key: string, val: string | null) => {
    const next = new URLSearchParams(searchParams.toString())
    if (!val) next.delete(key)
    else next.set(key, val)
    if (key !== 'page') next.delete('page')
    const base = categorySlug ? `/category/${categorySlug}` : '/products'
    const qs = next.toString()
    router.push(qs ? `${base}?${qs}` : base)
  }

  const clearAll = () => {
    router.push(categorySlug ? `/category/${categorySlug}` : '/products')
  }

  const activeChips: { key: string; label: string }[] = []
  if (inStock) activeChips.push({ key: 'in_stock', label: 'فقط کالاهای موجود' })
  if (specialOffer) activeChips.push({ key: 'special_offer', label: 'فقط شگفت‌انگیزها' })
  if (skinType) {
    const matched = meta.skin_types.find((s) => (s.code || s.slug) === skinType)
    activeChips.push({ key: 'skin_type', label: `نوع پوست: ${matched?.name || skinType}` })
  }
  if (concern) {
    const matched = meta.concerns.find((c) => c.slug === concern)
    activeChips.push({ key: 'concern', label: `نیاز پوستی: ${matched?.name || concern}` })
  }
  if (brand) {
    const matched = brands.find((b) => b.slug === brand)
    activeChips.push({ key: 'brand', label: `برند: ${matched?.name || brand}` })
  }
  if (texture) {
    const matched = meta.textures.find((t) => t.value === texture)
    activeChips.push({ key: 'texture', label: `بافت: ${matched?.label || texture}` })
  }
  if (search) activeChips.push({ key: 'search', label: `جستجو: «${search}»` })

  const filterPanel = (
    <div className="space-y-5 text-xs">
      <div className="flex items-center justify-between border-b border-[var(--mahva-border)] pb-3">
        <span className="font-black text-sm">فیلترهای تخصصی</span>
        <button type="button" onClick={clearAll} className="text-[var(--mahva-primary)] font-semibold cursor-pointer">
          حذف فیلترها
        </button>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5">
        <label className="flex items-center justify-between cursor-pointer">
          <span>فقط کالاهای موجود</span>
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParam('in_stock', e.target.checked ? 'true' : null)}
            className="accent-[var(--mahva-primary)]"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span>فقط شگفت‌انگیزها</span>
          <input
            type="checkbox"
            checked={specialOffer}
            onChange={(e) => updateParam('special_offer', e.target.checked ? 'true' : null)}
            className="accent-[var(--mahva-primary)]"
          />
        </label>
      </div>

      {/* Skin Type */}
      <div className="space-y-2 border-t border-[var(--mahva-border)] pt-3">
        <div className="font-bold">نوع پوست</div>
        <div className="space-y-1.5">
          {meta.skin_types.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => updateParam('skin_type', skinType === st.code ? null : (st.code || st.slug))}
              className={`block w-full rounded-lg px-2.5 py-1.5 text-right transition cursor-pointer ${
                skinType === (st.code || st.slug)
                  ? 'bg-[var(--mahva-primary)] text-white font-bold'
                  : 'hover:bg-[var(--mahva-surface)]'
              }`}
            >
              {st.name}
            </button>
          ))}
        </div>
      </div>

      {/* Skin Concerns */}
      <div className="space-y-2 border-t border-[var(--mahva-border)] pt-3">
        <div className="font-bold">نیاز و مشکل پوستی</div>
        <div className="flex flex-wrap gap-1.5">
          {meta.concerns.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => updateParam('concern', concern === c.slug ? null : c.slug)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] transition cursor-pointer ${
                concern === c.slug
                  ? 'border-[var(--mahva-primary)] bg-[var(--mahva-primary)] text-white font-bold'
                  : 'border-[var(--mahva-border)] bg-white hover:border-[var(--mahva-primary)]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-2 border-t border-[var(--mahva-border)] pt-3">
        <label htmlFor="filter-brand" className="block font-bold">برند</label>
        <select
          id="filter-brand"
          value={brand}
          onChange={(e) => updateParam('brand', e.target.value || null)}
          className="h-9 w-full rounded-xl border border-[var(--mahva-border)] bg-white px-2.5 text-xs"
        >
          <option value="">همه برندها</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>{b.name}</option>
          ))}
        </select>
      </div>

      {/* Texture */}
      <div className="space-y-2 border-t border-[var(--mahva-border)] pt-3">
        <label htmlFor="filter-texture" className="block font-bold">بافت محصول</label>
        <select
          id="filter-texture"
          value={texture}
          onChange={(e) => updateParam('texture', e.target.value || null)}
          className="h-9 w-full rounded-xl border border-[var(--mahva-border)] bg-white px-2.5 text-xs"
        >
          <option value="">همه بافت‌ها</option>
          {meta.textures.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-[var(--mahva-text)]">{pageTitle}</h1>
          {search && <p className="text-xs text-[var(--mahva-muted)] mt-1">نتایج جستجو برای: «{search}»</p>}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFilters(true)}
            aria-expanded={mobileFilters}
            className="flex items-center gap-1.5 rounded-xl border border-[var(--mahva-border)] bg-white px-3 py-2 text-xs font-bold lg:hidden cursor-pointer"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            فیلترها
            {activeChips.length > 0 && (
              <span className="rounded-full bg-[var(--mahva-primary)] px-1.5 py-0.5 text-[10px] tabular-nums text-white">
                {activeChips.length.toLocaleString('fa-IR')}
              </span>
            )}
          </button>
          <span className="text-xs tabular-nums text-[var(--mahva-muted)]">{total.toLocaleString('fa-IR')} کالا</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-2xl border border-[var(--mahva-border)] bg-white p-4">
            {filterPanel}
          </div>
        </aside>

        {/* Main Products Grid */}
        <div className="lg:col-span-9 space-y-4">
          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => updateParam(chip.key, null)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--mahva-primary)]/30 bg-[var(--mahva-primary-light)] px-3 py-1 text-[11px] font-bold text-[var(--mahva-primary-dark)] transition-colors hover:bg-[var(--mahva-primary)] hover:text-white cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <X className="size-3" aria-hidden="true" />
                </button>
              ))}
              {activeChips.length > 1 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="px-2 py-1 text-[11px] font-semibold text-[var(--mahva-muted)] hover:text-[var(--mahva-danger)] cursor-pointer"
                >
                  پاک کردن همه
                </button>
              )}
            </div>
          )}

          {/* Sort Bar */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--mahva-border)] bg-white px-4 py-2.5 text-xs">
            <span className="font-bold text-[var(--mahva-muted)]">مرتب‌سازی:</span>
            {[
              { value: 'newest', label: 'جدیدترین' },
              { value: 'bestseller', label: 'پرفروش‌ترین' },
              { value: 'price_asc', label: 'ارزان‌ترین' },
              { value: 'price_desc', label: 'گران‌ترین' },
            ].map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => updateParam('ordering', s.value)}
                aria-pressed={ordering === s.value}
                className={`rounded-lg px-3 py-1.5 transition-colors cursor-pointer ${
                  ordering === s.value
                    ? 'bg-[var(--mahva-primary-light)] font-bold text-[var(--mahva-primary)]'
                    : 'hover:bg-[var(--mahva-surface)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-busy="true" aria-label="در حال بارگذاری محصولات">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex flex-col rounded-2xl border border-[var(--mahva-border)] bg-white p-3 space-y-3 animate-pulse">
                  <div className="h-4 w-20 rounded bg-[var(--mahva-surface)]" />
                  <div className="aspect-square w-full rounded-xl bg-[var(--mahva-surface)]" />
                  <div className="h-3 w-16 rounded bg-[var(--mahva-surface)]" />
                  <div className="h-8 w-full rounded bg-[var(--mahva-surface)]" />
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--mahva-border)]/50">
                    <div className="h-4 w-24 rounded bg-[var(--mahva-surface)]" />
                    <div className="size-9 rounded-xl bg-[var(--mahva-surface)]" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-[var(--mahva-border)] bg-white p-10 text-center space-y-3">
              <p className="text-sm font-bold">محصولی با این فیلترها پیدا نشد.</p>
              <p className="text-xs text-[var(--mahva-muted)]">فیلترهای انتخاب‌شده را تغییر دهید یا همه‌ی محصولات را ببینید.</p>
              <button
                type="button"
                onClick={clearAll}
                className="rounded-xl bg-[var(--mahva-primary)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--mahva-primary-dark)] cursor-pointer"
              >
                نمایش همه محصولات
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav aria-label="صفحه‌بندی محصولات" className="flex items-center justify-center gap-2 pt-4">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', page - 1 <= 1 ? null : String(page - 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--mahva-border)] bg-white px-3 py-2 text-xs font-bold transition-colors hover:border-[var(--mahva-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="size-4" aria-hidden="true" />
                    قبلی
                  </button>
                  <span className="px-3 text-xs font-semibold tabular-nums text-[var(--mahva-muted)]">
                    صفحه {page.toLocaleString('fa-IR')} از {totalPages.toLocaleString('fa-IR')}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => updateParam('page', String(page + 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--mahva-border)] bg-white px-3 py-2 text-xs font-bold transition-colors hover:border-[var(--mahva-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    بعدی
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilters && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={() => setMobileFilters(false)}
          role="dialog"
          aria-modal="true"
          aria-label="فیلترهای محصولات"
        >
          <div
            className="h-full w-80 max-w-[85vw] bg-white p-4 overflow-y-auto overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end pb-2">
              <button
                type="button"
                onClick={() => setMobileFilters(false)}
                aria-label="بستن فیلترها"
                className="rounded-lg p-1.5 hover:bg-[var(--mahva-surface)] cursor-pointer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </div>
  )
}
