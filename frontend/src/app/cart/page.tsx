'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ShoppingBag, Tag, Trash2, Truck } from 'lucide-react'
import { apiRequest, formatToman } from '@/lib/api'
import { FREE_SHIPPING_THRESHOLD, useStore } from '@/context/StoreContext'

export default function CartPage() {
  const {
    cart,
    cartSubtotal,
    shippingCost,
    freeShippingRemaining,
    updateQuantity,
    removeFromCart,
    user,
  } = useStore()

  const [couponCode, setCouponCode] = useState('')
  const [couponMsg, setCouponMsg] = useState('')
  const [discountAmount, setDiscountAmount] = useState(0)
  const [appliedCode, setAppliedCode] = useState('')

  const effectiveSubtotal = Math.max(0, cartSubtotal - discountAmount)
  const effectiveShipping = effectiveSubtotal === 0 || effectiveSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : shippingCost
  const finalTotal = effectiveSubtotal + effectiveShipping
  const progressPct = Math.min(100, Math.round((effectiveSubtotal / FREE_SHIPPING_THRESHOLD) * 100))

  const applyCoupon = async () => {
    if (!couponCode.trim()) return
    try {
      const res = await apiRequest<any>('orders/validate-coupon/', {
        method: 'POST',
        body: { code: couponCode.trim(), subtotal: cartSubtotal },
      })
      setCouponMsg(res.message)
      if (res.valid) {
        setDiscountAmount(res.discount_amount)
        setAppliedCode(res.code)
      } else {
        setDiscountAmount(0)
        setAppliedCode('')
      }
    } catch (err: any) {
      setCouponMsg(err.message)
    }
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[var(--mahva-primary-light)] text-[var(--mahva-primary)]">
          <ShoppingBag className="size-8" />
        </div>
        <h1 className="text-xl font-black">سبد خرید شما خالی است</h1>
        <p className="text-xs text-[var(--mahva-muted)]">می‌توانید از محصولات آرایشی و مراقبت پوست مهوا دیدن کنید.</p>
        <Link href="/products" className="inline-block rounded-xl bg-[var(--mahva-primary)] px-6 py-3 text-xs font-bold text-white">
          مشاهده فروشگاه
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <h1 className="text-xl font-black">سبد خرید شما</h1>

      {/* Free Shipping Progress Bar */}
      <div className="rounded-2xl border border-[var(--mahva-border)] bg-white p-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-2 text-[var(--mahva-primary)]">
            <Truck className="size-4" />
            {effectiveShipping === 0
              ? 'تبریک! ارسال سفارش شما رایگان است.'
              : `${formatToman(freeShippingRemaining)} تا ارسال رایگان (سقف ۳ میلیون تومان)`}
          </span>
          <span>{progressPct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--mahva-surface)]">
          <div
            className="h-full rounded-full bg-[var(--mahva-primary)] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3">
          {cart.map((item) => (
            <div key={item.variantId} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--mahva-border)] bg-white p-4">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <img src={item.image} alt={item.title} className="size-20 rounded-xl object-cover bg-[var(--mahva-surface)] shrink-0" />
                <div className="min-w-0 space-y-1">
                  <Link href={`/product/${item.slug}`} className="block text-xs font-bold hover:text-[var(--mahva-primary)]">
                    {item.title}
                  </Link>
                  <div className="flex items-center gap-2 text-[11px] text-[var(--mahva-muted)]">
                    {item.colorHex && <span className="size-3 rounded-full border" style={{ backgroundColor: item.colorHex }} />}
                    <span>{item.variantTitle}</span>
                  </div>
                  <div className="text-xs font-black text-[var(--mahva-primary)]">{formatToman(item.unitPrice)}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-[var(--mahva-border)]">
                  <button type="button" onClick={() => updateQuantity(item.variantId, item.quantity - 1)} className="px-3 py-1.5 text-sm font-bold cursor-pointer">-</button>
                  <span className="px-2 text-xs font-bold">{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.variantId, item.quantity + 1)} className="px-3 py-1.5 text-sm font-bold cursor-pointer">+</button>
                </div>
                <button type="button" onClick={() => removeFromCart(item.variantId)} className="rounded-lg p-2 text-red-500 hover:bg-red-50 cursor-pointer">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Box */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[var(--mahva-border)] bg-white p-5 space-y-4 text-xs">
            <div className="font-black text-sm">خلاصه سفارش</div>

            {/* Coupon */}
            <div className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="کد تخفیف (مثلا MAHVA10)"
                  dir="ltr"
                  className="h-9 flex-1 rounded-xl border border-[var(--mahva-border)] px-3 text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="flex items-center gap-1 rounded-xl bg-[var(--mahva-surface)] px-3 font-bold text-[var(--mahva-primary)] hover:bg-[var(--mahva-primary-light)] cursor-pointer"
                >
                  <Tag className="size-3.5" />
                  اعمال
                </button>
              </div>
              {couponMsg && <p className="text-[11px] text-[var(--mahva-primary)]">{couponMsg}</p>}
            </div>

            <div className="space-y-2 border-t border-[var(--mahva-border)] pt-3">
              <div className="flex justify-between">
                <span className="text-[var(--mahva-muted)]">جمع کل کالاها:</span>
                <span className="font-bold">{formatToman(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>تخفیف ({appliedCode}):</span>
                  <span className="font-bold">- {formatToman(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[var(--mahva-muted)]">هزینه ارسال:</span>
                <span className="font-bold">{effectiveShipping === 0 ? 'رایگان' : formatToman(effectiveShipping)}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--mahva-border)] pt-2.5 text-sm font-black">
                <span>مبلغ قابل پرداخت:</span>
                <span className="text-[var(--mahva-primary)]">{formatToman(finalTotal)}</span>
              </div>
            </div>

            <Link
              href={user ? `/checkout${appliedCode ? `?coupon=${appliedCode}` : ''}` : `/auth?next=/checkout`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--mahva-primary)] py-3 text-xs font-bold text-white hover:bg-[var(--mahva-primary-dark)]"
            >
              <span>{user ? 'ادامه و ثبت سفارش' : 'ورود و ادامه خرید'}</span>
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
