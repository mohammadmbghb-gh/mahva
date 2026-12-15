'use client'

import React, { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  Sparkles,
  Trash2,
  User as UserIcon,
} from 'lucide-react'
import {
  apiRequest,
  formatToman,
  type OrderRecord,
  type ProductSummary,
  type UserAddress,
} from '@/lib/api'
import { useStore } from '@/context/StoreContext'
import { ProductCard } from '@/components/ProductCard'

const SKIN_OPTIONS = [
  { value: 'oily', label: 'پوست چرب' },
  { value: 'dry', label: 'پوست خشک' },
  { value: 'combination', label: 'پوست مختلط' },
  { value: 'normal', label: 'پوست نرمال' },
  { value: 'sensitive', label: 'پوست حساس' },
  { value: 'unknown', label: 'نامشخص' },
]

function PanelContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialTab = (searchParams.get('tab') as 'orders' | 'skin' | 'wishlist' | 'addresses') || 'orders'

  const { token, user, authReady, refreshUser, logout, showToast } = useStore()
  const [tab, setTab] = useState<'orders' | 'skin' | 'wishlist' | 'addresses'>(initialTab)

  const [orders, setOrders] = useState<OrderRecord[]>([])
  const [wishlist, setWishlist] = useState<ProductSummary[]>([])
  const [addresses, setAddresses] = useState<UserAddress[]>([])
  const [recommendations, setRecommendations] = useState<ProductSummary[]>([])

  const [fullName, setFullName] = useState('')
  const [skinType, setSkinType] = useState('unknown')
  const [savingProfile, setSavingProfile] = useState(false)

  // New Address Form
  const [addrTitle, setAddrTitle] = useState('منزل')
  const [addrName, setAddrName] = useState('')
  const [addrPhone, setAddrPhone] = useState('')
  const [addrProvince, setAddrProvince] = useState('تهران')
  const [addrCity, setAddrCity] = useState('تهران')
  const [addrText, setAddrText] = useState('')

  useEffect(() => {
    setTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    if (!authReady) return
    if (!token) {
      router.push('/auth?next=/panel')
      return
    }
    if (user) {
      setFullName(user.full_name)
      setSkinType(user.skin_type)
      setAddrName(user.full_name)
      setAddrPhone(user.phone)
    }
    apiRequest<{ results: OrderRecord[] }>('orders/my-orders/', { token })
      .then((res) => setOrders(res.results))
      .catch(() => {})
    apiRequest<ProductSummary[]>('catalog/wishlist/', { token })
      .then(setWishlist)
      .catch(() => {})
    apiRequest<UserAddress[]>('accounts/addresses/', { token })
      .then(setAddresses)
      .catch(() => {})
    apiRequest<{ results: ProductSummary[] }>('catalog/recommendations/', { token })
      .then((r) => setRecommendations(r.results.slice(0, 4)))
      .catch(() => {})
  }, [authReady, token, user, router])

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    setSavingProfile(true)
    try {
      await apiRequest('accounts/me/', {
        method: 'PATCH',
        body: { full_name: fullName, skin_type: skinType },
        token,
      })
      await refreshUser()
      const rec = await apiRequest<{ results: ProductSummary[] }>('catalog/recommendations/', { token })
      setRecommendations(rec.results.slice(0, 4))
      showToast('اطلاعات پروفایل و نوع پوست شما ذخیره شد.')
    } catch (err: any) {
      showToast(err.message)
    } finally {
      setSavingProfile(false)
    }
  }

  const addAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    try {
      const created = await apiRequest<UserAddress>('accounts/addresses/', {
        method: 'POST',
        body: {
          title: addrTitle,
          recipient_name: addrName,
          phone: addrPhone,
          province: addrProvince,
          city: addrCity,
          postal_address: addrText,
          is_default: addresses.length === 0,
        },
        token,
      })
      setAddresses([created, ...addresses])
      setAddrText('')
      showToast('آدرس جدید ثبت شد.')
    } catch (err: any) {
      showToast(err.message)
    }
  }

  const deleteAddress = async (id: number) => {
    if (!token) return
    await apiRequest(`accounts/addresses/${id}/`, { method: 'DELETE', token })
    setAddresses(addresses.filter((a) => a.id !== id))
  }

  const removeWish = async (productId: number) => {
    if (!token) return
    await apiRequest('catalog/wishlist/toggle/', { method: 'POST', body: { product_id: productId }, token })
    setWishlist(wishlist.filter((w) => w.id !== productId))
  }

  if (!authReady || !user) {
    return <div className="p-12 text-center text-xs">در حال بارگذاری پنل کاربری...</div>
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl border border-[var(--mahva-border)] bg-white p-4 space-y-4 text-xs">
            <div className="flex items-center gap-3 border-b border-[var(--mahva-border)] pb-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-[var(--mahva-primary-light)] text-[var(--mahva-primary)]">
                <UserIcon className="size-5" />
              </div>
              <div>
                <div className="font-black text-sm">{user.full_name || 'کاربر مهوا'}</div>
                <div className="text-[11px] text-[var(--mahva-muted)] font-mono" dir="ltr">{user.phone}</div>
              </div>
            </div>

            <div className="space-y-1">
              {[
                { id: 'orders', label: `خریدهای من (${orders.length})`, icon: Package },
                { id: 'skin', label: 'پروفایل و نوع پوست', icon: Sparkles },
                { id: 'wishlist', label: `علاقه‌مندی‌ها (${wishlist.length})`, icon: Heart },
                { id: 'addresses', label: `آدرس‌های من (${addresses.length})`, icon: MapPin },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as any)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 font-bold transition cursor-pointer ${
                    tab === item.id
                      ? 'bg-[var(--mahva-primary)] text-white'
                      : 'hover:bg-[var(--mahva-surface)] text-[var(--mahva-text)]'
                  }`}
                >
                  <item.icon className="size-4" />
                  <span>{item.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  logout()
                  router.push('/')
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 font-bold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="size-4" />
                <span>خروج از حساب</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-5">
          {/* Tab 1: Purchase History */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <h1 className="text-lg font-black">تاریخچه خریدها و سفارش‌های من</h1>
              {orders.length === 0 ? (
                <div className="rounded-2xl border border-[var(--mahva-border)] bg-white p-10 text-center text-xs space-y-3">
                  <p className="text-[var(--mahva-muted)]">شما هنوز سفارشی ثبت نکرده‌اید.</p>
                  <Link href="/products" className="inline-block rounded-xl bg-[var(--mahva-primary)] px-5 py-2.5 font-bold text-white">
                    شروع خرید از مهوا
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="rounded-2xl border border-[var(--mahva-border)] bg-white p-5 space-y-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--mahva-border)] pb-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono font-black text-sm text-[var(--mahva-primary)]" dir="ltr">
                          {order.order_number}
                        </span>
                        <span className="rounded-full bg-[var(--mahva-primary-light)] px-3 py-1 font-bold text-[var(--mahva-primary)]">
                          {order.status_display}
                        </span>
                        {order.shipping_cost === 0 && (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">ارسال رایگان</span>
                        )}
                      </div>
                      <div className="font-black text-sm">{formatToman(order.total_amount)}</div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {order.items.map((it) => (
                        <div key={it.id} className="flex items-center gap-3 rounded-xl bg-[var(--mahva-surface)] p-2.5">
                          {it.image_url && <img src={it.image_url} alt={it.product_title} className="size-12 rounded-lg object-cover" />}
                          <div className="min-w-0 flex-1">
                            <div className="font-bold truncate">{it.product_title}</div>
                            <div className="text-[11px] text-[var(--mahva-muted)]">
                              {it.variant_title} × {it.quantity} — {formatToman(it.line_total)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--mahva-muted)] pt-1">
                      <span>آدرس ارسال: {order.province}، {order.city}، {order.postal_address}</span>
                      {order.payment_ref && <span className="font-mono">کد پیگیری: {order.payment_ref}</span>}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 2: Profile & Skin Type */}
          {tab === 'skin' && (
            <div className="space-y-6">
              <form onSubmit={saveProfile} className="rounded-2xl border border-[var(--mahva-border)] bg-white p-5 space-y-4 text-xs">
                <h1 className="text-lg font-black">پروفایل و ثبت نوع پوست</h1>
                <p className="text-[var(--mahva-muted)]">
                  با مشخص کردن نوع پوست خود، فروشگاه مهوا به صورت هوشمند سرم‌ها، شوینده‌ها و ضدآفتاب‌های متناسب با پوست شما را پیشنهاد می‌دهد.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold">نام و نام خانوادگی</label>
                    <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-10 w-full rounded-xl border border-[var(--mahva-border)] px-3" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold">نوع پوست شما</label>
                    <select value={skinType} onChange={(e) => setSkinType(e.target.value)} className="h-10 w-full rounded-xl border border-[var(--mahva-border)] px-3 bg-white">
                      {SKIN_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-xl bg-[var(--mahva-primary)] px-6 py-2.5 font-bold text-white hover:bg-[var(--mahva-primary-dark)] cursor-pointer"
                >
                  {savingProfile ? 'در حال ذخیره...' : 'ذخیره اطلاعات و بروزرسانی پیشنهادها'}
                </button>
              </form>

              {recommendations.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-base font-black text-[var(--mahva-primary)]">پیشنهاد اختصاصی مهوا برای {user.skin_type_display}</h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {recommendations.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Wishlist */}
          {tab === 'wishlist' && (
            <div className="space-y-4">
              <h1 className="text-lg font-black">لیست علاقه‌مندی‌های من</h1>
              {wishlist.length === 0 ? (
                <div className="rounded-2xl border border-[var(--mahva-border)] bg-white p-10 text-center text-xs text-[var(--mahva-muted)]">
                  لیست علاقه‌مندی‌های شما خالی است.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {wishlist.map((p) => (
                    <div key={p.id} className="space-y-2">
                      <ProductCard product={p} />
                      <button
                        type="button"
                        onClick={() => removeWish(p.id)}
                        className="w-full rounded-xl border border-red-200 bg-white py-1.5 text-[11px] font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        حذف از علاقه‌مندی‌ها
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Addresses */}
          {tab === 'addresses' && (
            <div className="space-y-5 text-xs">
              <h1 className="text-lg font-black">مدیریت آدرس‌های ارسال</h1>
              <form onSubmit={addAddress} className="rounded-2xl border border-[var(--mahva-border)] bg-white p-5 space-y-3">
                <div className="font-bold text-sm">افزودن آدرس جدید</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input value={addrTitle} onChange={(e) => setAddrTitle(e.target.value)} placeholder="عنوان (منزل/محل کار)" required className="h-10 rounded-xl border border-[var(--mahva-border)] px-3" />
                  <input value={addrName} onChange={(e) => setAddrName(e.target.value)} placeholder="نام گیرنده" required className="h-10 rounded-xl border border-[var(--mahva-border)] px-3" />
                  <input value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} placeholder="شماره تماس" dir="ltr" required className="h-10 rounded-xl border border-[var(--mahva-border)] px-3" />
                  <input value={addrProvince} onChange={(e) => setAddrProvince(e.target.value)} placeholder="استان" required className="h-10 rounded-xl border border-[var(--mahva-border)] px-3" />
                  <input value={addrCity} onChange={(e) => setAddrCity(e.target.value)} placeholder="شهر" required className="h-10 rounded-xl border border-[var(--mahva-border)] px-3" />
                  <input value={addrText} onChange={(e) => setAddrText(e.target.value)} placeholder="نشانی پستی کامل..." required className="h-10 rounded-xl border border-[var(--mahva-border)] px-3 sm:col-span-3" />
                </div>
                <button type="submit" className="rounded-xl bg-[var(--mahva-primary)] px-5 py-2.5 font-bold text-white cursor-pointer">
                  ثبت آدرس جدید
                </button>
              </form>

              <div className="space-y-3">
                {addresses.map((a) => (
                  <div key={a.id} className="flex items-center justify-between rounded-2xl border border-[var(--mahva-border)] bg-white p-4">
                    <div>
                      <div className="font-bold">{a.title} — {a.recipient_name} ({a.phone})</div>
                      <div className="text-[var(--mahva-muted)] mt-1">{a.province}، {a.city}، {a.postal_address}</div>
                    </div>
                    <button type="button" onClick={() => deleteAddress(a.id)} className="text-red-500 p-2 cursor-pointer">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function PanelPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs">در حال بارگذاری...</div>}>
      <PanelContent />
    </Suspense>
  )
}
