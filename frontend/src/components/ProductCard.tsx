'use client'

import Link from 'next/link'
import { ShoppingBag, Star } from 'lucide-react'
import { formatToman, type ProductSummary } from '@/lib/api'
import { useStore } from '@/context/StoreContext'

export function ProductCard({ product }: { product: ProductSummary }) {
  const { addToCart } = useStore()
  const variant = product.default_variant
  const hasDiscount = Boolean(variant && variant.discount_percent > 0)
  const outOfStock = !variant || variant.stock <= 0
  const colorVariants = product.variants.filter((v) => v.color_hex)

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-[var(--mahva-border)] bg-[var(--mahva-bg)] p-3 transition-all hover:-translate-y-0.5 hover:shadow-md">
      {/* Top Badges */}
      <div className="flex items-center justify-between gap-1 pb-2 min-h-[24px]">
        {product.is_special_offer ? (
          <span className="rounded-md bg-[var(--mahva-accent)]/20 px-2 py-0.5 text-[11px] font-bold text-[var(--mahva-accent-dark)]">
            پیشنهاد ویژه
          </span>
        ) : (
          <span className="text-[11px] text-[var(--mahva-muted)]">{product.brand_name}</span>
        )}
        {hasDiscount && variant && (
          <span className="rounded-full bg-[var(--mahva-danger)] px-2 py-0.5 text-[11px] font-bold text-white">
            {variant.discount_percent.toLocaleString('fa-IR')}٪
          </span>
        )}
      </div>

      {/* Image */}
      <Link href={`/product/${product.slug}`} className="relative mb-3 block aspect-square overflow-hidden rounded-xl bg-[var(--mahva-surface)]">
        <img
          src={product.primary_image || '/media/mahva/products/serum.webp'}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </Link>

      {/* Swatches + Rating */}
      <div className="mb-1.5 flex items-center justify-between gap-2 min-h-[20px]">
        <div className="flex items-center gap-1">
          {colorVariants.slice(0, 4).map((cv) => (
            <span
              key={cv.id}
              title={cv.color_name}
              className="inline-block size-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: cv.color_hex }}
            />
          ))}
          {colorVariants.length === 0 && product.skin_types[0] && (
            <span className="rounded bg-[var(--mahva-primary-light)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--mahva-primary)]">
              {product.skin_types[0].name}
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5 text-[11px] font-medium text-[var(--mahva-muted)]">
          <Star className="size-3.5 fill-amber-400 text-amber-400" />
          <span>{product.rating_avg.toLocaleString('fa-IR')}</span>
        </div>
      </div>

      {/* Title */}
      <Link
        href={`/product/${product.slug}`}
        className="mb-3 line-clamp-2 min-h-[40px] text-xs font-semibold leading-5 text-[var(--mahva-text)] hover:text-[var(--mahva-primary)] transition"
      >
        {product.title}
      </Link>

      {/* Price & Quick Add */}
      <div className="mt-auto flex items-end justify-between gap-2 border-t border-[var(--mahva-border)]/60 pt-2.5">
        <div>
          {hasDiscount && variant ? (
            <>
              <div className="text-[11px] text-[var(--mahva-muted)] line-through">
                {variant.price.toLocaleString('fa-IR')}
              </div>
              <div className="text-sm font-black text-[var(--mahva-primary)]">
                {formatToman(variant.effective_price)}
              </div>
            </>
          ) : variant ? (
            <div className="text-sm font-black text-[var(--mahva-text)]">
              {formatToman(variant.effective_price)}
            </div>
          ) : (
            <div className="text-xs text-[var(--mahva-muted)]">ناموجود</div>
          )}
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={() => variant && addToCart(product, variant, 1)}
          title="افزودن به سبد خرید"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--mahva-primary)] text-white transition hover:bg-[var(--mahva-primary-dark)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ShoppingBag className="size-4" />
        </button>
      </div>
    </div>
  )
}
