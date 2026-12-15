'use client'

import React, { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle2, CreditCard, MapPin, ShieldCheck } from 'lucide-react'
import { apiRequest, formatToman, type OrderRecord, type UserAddress } from '@/lib/api'
import { useStore } from '@/context/StoreContext'

function CheckoutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialCoupon = searchParams.get('coupon') || ''

  const { cart, cartSubtotal, shippingCost, token, user, authReady, clearCart, showToast } = useStore()

  const [addresses, setAddresses] = useState<UserAddress[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [recipientName, setRecipientName] = useState('')
  const [recipientPhone, setRecipientPhone] = useState('')
  const [province, setProvince] = useState('تهران')
  const [city, setCity] = useState('تهران')
  const [postalAddress, setPostalAddress] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [couponCode, setCouponCode] = useState(initialCoupon)

  const [submitting, setSubmitting] = useState(false)
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null)
  const [paying, setPaying] = useState(false)
  const [payResult, setPayResult] = useState<'idle' | 'success' | 'failed'>('idle')

  useEffect(() => {
    if (!authReady) return
    if (!token) {
      router.push('/auth?next=/checkout')
      return
    }
    if (user) {
      setRecipientName(user.full_name || '')
      setRecipientPhone(user.phone || '')
    }
    apiRequest<UserAddress[]>('accounts/addresses/', { token })
      .then((list) => {
        setAddresses(list)
        const def = list.find((a) => a.is_default) || list[0]
        if (def) setSelectedAddressId(def.id)
      })
      .catch(() => {})
  }, [authReady, token, user, router])

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || cart.length === 0) return
    setSubmitting(true)
    try {
      const payload: Record<string, unknown> = {
        items: cart.map((c) => ({ variant_id: c.variantId, quantity: c.quantity })),
        coupon_code: couponCode.trim() || undefined,
      }
      if (selectedAddressId) {
        payload.address_id = selectedAddressId
      } else {
        payload.recipient_name = recipientName
        payload.recipient_phone = recipientPhone
        payload.province = province
        payload.city = city
        payload.postal_address = postalAddress
        payload.postal_code = postalCode
      }
      const order = await apiRequest<OrderRecord>('orders/checkout/', {
        method: 'POST',
        body: payload,
        token,
      })
      setCreatedOrder(order)
      clearCart()
    } catch (err: any) {
      showToast(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleMockPay = async (success: boolean) => {
    if (!createdOrder || !token) return
    setPaying(true)
    try {
      const res = await apiRequest<{ order: OrderRecord }>(`orders/${createdOrder.order_number}/mock-pay/`, {
        method: 'POST',
        body: { success },
        token,
      })
      setCreatedOrder(res.order)
      setPayResult('success')
      showToast('پرداخت آزمایشی با موفقیت انجام شد!')
    } catch (err: any) {
      setPayResult('failed')
      showToast(err.message)
    } finally {
      setPaying(false)
    }
  }

  if (createdOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-3xl border border-[var(--mahva-border)] bg-white p-6 space-y-5 text-xs">
          {payResult === 'success' ? (
            <div className="text-center space-y-3 py-4">
              <CheckCircle2 className="size-14 text-emerald-600 mx-auto" />
              <h1 className="text-xl font-black text-emerald-700">سفارش شما با موفقیت ثبت و پرداخت شد!</h1>
              <p className="text-[var(--mahva-muted)]">
                شماره سفارش: <strong dir="ltr">{createdOrder.order_number}</strong> · کد پیگیری پرداخت: <strong dir="ltr">{createdOrder.payment_ref}</strong>
              </p>
              <div className="pt-3 flex justify-center gap-3">
                <Link href="/panel" className="rounded-xl bg-[var(--mahva-primary)] px-5 py-2.5 font-bold text-white">
                  مشاهده در پنل کاربری و سابقه خرید
                </Link>
                <Link href="/" className="rounded-xl border border-[var(--mahva-border)] px-5 py-2.5 font-bold">
                  بازگشت به صفحه اصلی
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 text-base font-black text-[var(--mahva-primary)]">
                <CreditCard className="size-5" />
                <span>درگاه پرداخت آزمایشی (شبیه‌سازی‌شده) مهوا</span>
              </div>
              <div className="rounded-2xl bg-[var(--mahva-surface)] p-4 space-y-1.5">
                <div className="flex justify-between"><span>شماره سفارش:</span><strong dir="ltr">{createdOrder.order_number}</strong></div>
                <div className="flex justify-between"><span>گیرنده:</span><span>{createdOrder.recipient_name} ({createdOrder.city})</span></div>
                <div className="flex justify-between"><span>هزینه ارسال:</span><span>{createdOrder.shipping_cost === 0 ? 'رایگان' : formatToman(createdOrder.shipping_cost)}</span></div>
                <div className="flex justify-between text-sm font-black pt-1 border-t border-[var(--mahva-border)]">
                  <span>مبلغ قابل پرداخت:</span>
                  <span className="text-[var(--mahva-primary)]">{formatToman(createdOrder.total_amount)}</span>
                </div>
              </div>
              {payResult === 'failed' && (
                <div className="rounded-xl bg-red-50 p-3 text-red-600 font-semibold">
                  پرداخت آزمایشی ناموفق شبیه‌سازی شد. می‌توانید مجدداً پرداخت موفق را تست کنید.
                </div>
              )}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={paying}
                  onClick={() => handleMockPay(true)}
                  className="flex-1 rounded-xl bg-[var(--mahva-primary)] py-3 font-bold text-white hover:bg-[var(--mahva-primary-dark)] cursor-pointer"
                >
                  {paying ? 'در حال پردازش...' : 'پرداخت موفق (تستی)'}
                </button>
                <button
                  type="button"
                  disabled={paying}
                  onClick={() => handleMockPay(false)}
                  className="rounded-xl border border-red-300 px-4 py-3 font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  شبیه‌سازی خطای پرداخت
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <h1 className="text-xl font-black">تکمیل اطلاعات ارسال و ثبت سفارش</h1>
      <form onSubmit={submitOrder} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-[var(--mahva-border)] bg-white p-5 space-y-4 text-xs">
          <div className="flex items-center gap-2 font-black text-sm">
            <MapPin className="size-4 text-[var(--mahva-primary)]" />
            <span>انتخاب آدرس ارسال</span>
          </div>

          {addresses.length > 0 && (
            <div className="space-y-2">
              {addresses.map((addr) => (
                <label
                  key={addr.id}
                  className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer ${
                    selectedAddressId === addr.id
                      ? 'border-[var(--mahva-primary)] bg-[var(--mahva-primary-light)]/50'
                      : 'border-[var(--mahva-border)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="addr"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                    className="mt-1 accent-[var(--mahva-primary)]"
                  />
                  <div>
                    <div className="font-bold">{addr.title} — {addr.recipient_name} ({addr.phone})</div>
                    <div className="text-[var(--mahva-muted)] mt-0.5">{addr.province}، {addr.city}، {addr.postal_address}</div>
                  </div>
                </label>
              ))}
              <label className="flex items-center gap-2 pt-1 cursor-pointer font-bold text-[var(--mahva-primary)]">
                <input
                  type="radio"
                  name="addr"
                  checked={selectedAddressId === null}
                  onChange={() => setSelectedAddressId(null)}
                  className="accent-[var(--mahva-primary)]"
                />
                <span>ثبت آدرس جدید برای این سفارش</span>
              </label>
            </div>
          )}

          {selectedAddressId === null && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <input value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="نام و نام خانوادگی گیرنده" required className="h-10 rounded-xl border border-[var(--mahva-border)] px-3" />
              <input value={recipientPhone} onChange={(e) => setRecipientPhone(e.target.value)} placeholder="شماره تماس" required dir="ltr" className="h-10 rounded-xl border border-[var(--mahva-border)] px-3" />
              <input value={province} onChange={(e) => setProvince(e.target.value)} placeholder="استان" required className="h-10 rounded-xl border border-[var(--mahva-border)] px-3" />
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="شهر" required className="h-10 rounded-xl border border-[var(--mahva-border)] px-3" />
              <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="کد پستی (اختیاری)" dir="ltr" className="h-10 rounded-xl border border-[var(--mahva-border)] px-3 sm:col-span-2" />
              <textarea value={postalAddress} onChange={(e) => setPostalAddress(e.target.value)} placeholder="نشانی کامل پستی..." rows={2} required className="rounded-xl border border-[var(--mahva-border)] p-3 sm:col-span-2" />
            </div>
          )}
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-[var(--mahva-border)] bg-white p-5 space-y-4 text-xs h-fit">
          <div className="font-black text-sm">فاکتور نهایی</div>
          <div className="space-y-2">
            <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="کد تخفیف (اختیاری)" dir="ltr" className="h-9 w-full rounded-xl border border-[var(--mahva-border)] px-3 uppercase" />
            <div className="flex justify-between pt-2"><span>تعداد اقلام:</span><span>{cart.reduce((s, i) => s + i.quantity, 0)} عدد</span></div>
            <div className="flex justify-between"><span>مبلغ کالاها:</span><span>{formatToman(cartSubtotal)}</span></div>
            <div className="flex justify-between"><span>هزینه ارسال:</span><span>{shippingCost === 0 ? 'رایگان (بالای ۳ میلیون)' : formatToman(shippingCost)}</span></div>
            <div className="flex justify-between border-t border-[var(--mahva-border)] pt-2 text-sm font-black">
              <span>جمع کل:</span>
              <span className="text-[var(--mahva-primary)]">{formatToman(cartSubtotal + shippingCost)}</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--mahva-primary)] py-3 font-bold text-white hover:bg-[var(--mahva-primary-dark)] disabled:opacity-40 cursor-pointer"
          >
            <ShieldCheck className="size-4" />
            <span>{submitting ? 'در حال ثبت سفارش...' : 'ثبت سفارش و انتقال به درگاه تست'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs">در حال بارگذاری...</div>}>
      <CheckoutContent />
    </Suspense>
  )
}
