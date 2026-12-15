'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { SlidersHorizontal, X } from 'lucide-react'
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
  }, [categorySlug, skinType, concern, brand, texture, inStock, specialOffer, ordering, search])

  const updateParam = (key: string, val: string | null) => {
    const next = new URLSearchParams(searchParams.toString())
    if (!val) next.delete(key)
    else next.set(key, val)
    const base = categorySlug ? `/category/${categorySlug}` : '/products'
    router.push(`${base}?${next.toString()}`)
  }

  const clearAll = () => {
    router.push(categorySlug ? `/category/${categorySlug}` : '/products')
  }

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
        <div className="font-bold">برند</div>
        <select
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
        <div className="font-bold">بافت محصول</div>
        <select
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
            className="flex items-center gap-1.5 rounded-xl border border-[var(--mahva-border)] bg-white px-3 py-2 text-xs font-bold lg:hidden"
          >
            <SlidersHorizontal className="size-4" />
            فیلترها
          </button>
          <span className="text-xs text-[var(--mahva-muted)]">{total.toLocaleString('fa-IR')} کالا</span>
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
                className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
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
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-white border border-[var(--mahva-border)]" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-[var(--mahva-border)] bg-white p-10 text-center space-y-3">
              <p className="text-sm font-bold">محصولی با این فیلترها پیدا نشد.</p>
              <button
                type="button"
                onClick={clearAll}
                className="rounded-xl bg-[var(--mahva-primary)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                نمایش همه محصولات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilters && (
        <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setMobileFilters(false)}>
          <div className="h-full w-80 bg-white p-4 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end pb-2">
              <button type="button" onClick={() => setMobileFilters(false)}>
                <X className="size-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </div>
  )
}
