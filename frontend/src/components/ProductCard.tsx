'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Check, ShoppingBag, Star } from 'lucide-react'
import { formatToman, type ProductSummary } from '@/lib/api'
import { useStore } from '@/context/StoreContext'

export function ProductCard({ product }: { product: ProductSummary }) {
  const { addToCart } = useStore()
  const fallbackVariant =
    (product.default_variant && product.default_variant.stock > 0
      ? product.default_variant
      : product.variants.find((v) => v.stock > 0)) ||
    product.default_variant ||
    product.variants[0] ||
    null

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(fallbackVariant?.id ?? null)
  const [justAdded, setJustAdded] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ?? fallbackVariant
  const hasDiscount = Boolean(variant && variant.discount_percent > 0)
  const outOfStock = !variant || variant.stock <= 0
  const colorVariants = product.variants.filter((v) => v.color_hex)

  const handleQuickAdd = () => {
    if (!variant || variant.stock <= 0) return
    addToCart(product, variant, 1)
    setJustAdded(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setJustAdded(false), 1400)
  }

  return (
    <article className="group relative flex flex-col justify-between rounded-2xl border border-[var(--mahva-border)] bg-[var(--mahva-bg)] p-3 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--mahva-primary)]/40 hover:shadow-md">
      {/* Top Badges */}
      <div className="flex items-center justify-between gap-1 pb-2 min-h-[24px]">
        {product.is_special_offer ? (
          <span className="rounded-md bg-[var(--mahva-accent)]/25 px-2 py-0.5 text-[11px] font-bold text-[var(--mahva-accent-dark)]">
            پیشنهاد ویژه
          </span>
        ) : (
          <span className="truncate text-[11px] text-[var(--mahva-muted)]">{product.brand_name}</span>
        )}
        {hasDiscount && variant && (
          <span className="shrink-0 rounded-full bg-[var(--mahva-danger)] px-2 py-0.5 text-[11px] font-bold tabular-nums text-white">
            {variant.discount_percent.toLocaleString('fa-IR')}٪
          </span>
        )}
      </div>

      {/* Image */}
      <Link
        href={`/product/${product.slug}`}
        className="relative mb-3 block aspect-square overflow-hidden rounded-xl bg-[var(--mahva-surface)]"
      >
        <img
          src={product.primary_image || '/media/mahva/products/serum.webp'}
          alt={product.title}
          width={400}
          height={400}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </Link>

      {/* Interactive Swatches + Rating */}
      <div className="mb-1.5 flex items-center justify-between gap-2 min-h-[24px]">
        <div className="flex items-center gap-1.5 min-w-0">
          {colorVariants.slice(0, 4).map((cv) => {
            const isActive = variant?.id === cv.id
            return (
              <button
                key={cv.id}
                type="button"
                onClick={() => setSelectedVariantId(cv.id)}
                title={cv.color_name || cv.title}
                aria-label={`انتخاب رنگ ${cv.color_name || cv.title}`}
                aria-pressed={isActive}
                className={`inline-block size-4 rounded-full border transition-transform cursor-pointer ${
                  isActive
                    ? 'scale-110 border-[var(--mahva-primary)] ring-2 ring-[var(--mahva-primary)]/30'
                    : 'border-black/20 hover:scale-110'
                }`}
                style={{ backgroundColor: cv.color_hex }}
              />
            )
          })}
          {colorVariants.length > 4 && (
            <span className="text-[10px] font-semibold tabular-nums text-[var(--mahva-muted)]">
              +{(colorVariants.length - 4).toLocaleString('fa-IR')}
            </span>
          )}
          {colorVariants.length === 0 && product.skin_types[0] && (
            <span className="truncate rounded bg-[var(--mahva-primary-light)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--mahva-primary)]">
              {product.skin_types[0].name}
            </span>
          )}
        </div>
        {product.reviews_count > 0 && (
          <div className="flex shrink-0 items-center gap-0.5 text-[11px] font-medium tabular-nums text-[var(--mahva-muted)]">
            <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span>{product.rating_avg.toLocaleString('fa-IR')}</span>
          </div>
        )}
      </div>

      {/* Title */}
      <Link
        href={`/product/${product.slug}`}
        className="mb-3 line-clamp-2 min-h-[40px] text-xs font-semibold leading-5 text-[var(--mahva-text)] hover:text-[var(--mahva-primary)] transition-colors"
      >
        {product.title}
      </Link>

      {/* Price & Quick Add */}
      <div className="mt-auto flex items-end justify-between gap-2 border-t border-[var(--mahva-border)]/60 pt-2.5">
        <div className="min-w-0">
          {hasDiscount && variant ? (
            <>
              <div className="text-[11px] tabular-nums text-[var(--mahva-muted)] line-through">
                {variant.price.toLocaleString('fa-IR')}
              </div>
              <div className="text-sm font-black tabular-nums text-[var(--mahva-primary)]">
                {formatToman(variant.effective_price)}
              </div>
            </>
          ) : variant ? (
            <div className="text-sm font-black tabular-nums text-[var(--mahva-text)]">
              {formatToman(variant.effective_price)}
            </div>
          ) : (
            <div className="text-xs text-[var(--mahva-muted)]">ناموجود</div>
          )}
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleQuickAdd}
          aria-label={
            outOfStock
              ? `${product.title} ناموجود است`
              : `افزودن ${product.title}${variant?.title ? ` (${variant.title})` : ''} به سبد خرید`
          }
          title={outOfStock ? 'ناموجود' : 'افزودن به سبد خرید'}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
            justAdded
              ? 'bg-emerald-600'
              : 'bg-[var(--mahva-primary)] hover:bg-[var(--mahva-primary-dark)]'
          }`}
        >
          {justAdded ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <ShoppingBag className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </article>
  )
}
