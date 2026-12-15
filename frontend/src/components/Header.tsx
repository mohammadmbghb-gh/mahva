'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronDown,
  Heart,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide-react'
import { apiRequest, formatToman, type CategoryNode, type ProductSummary } from '@/lib/api'
import { useStore } from '@/context/StoreContext'
import { MahvaLogo } from './MahvaLogo'

export function Header() {
  const router = useRouter()
  const { cart, cartCount, cartSubtotal, removeFromCart, user } = useStore()

  const [categories, setCategories] = useState<CategoryNode[]>([])
  const [megaOpen, setMegaOpen] = useState(false)
  const [activeRootId, setActiveRootId] = useState<number | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ProductSummary[]>([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    apiRequest<CategoryNode[]>('catalog/categories/')
      .then((data) => {
        setCategories(data)
        if (data[0]) setActiveRootId(data[0].id)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      return
    }
    const timer = setTimeout(() => {
      setSearching(true)
      apiRequest<{ results: ProductSummary[] }>(`catalog/products/?search=${encodeURIComponent(trimmed)}`)
        .then((d) => setResults(d.results.slice(0, 6)))
        .catch(() => setResults([]))
        .finally(() => setSearching(false))
    }, 250)
    return () => clearTimeout(timer)
  }, [query])

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setResults([])
    router.push(`/products?search=${encodeURIComponent(query.trim())}`)
  }

  const activeRoot = categories.find((c) => c.id === activeRootId) ?? categories[0]

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--mahva-border)] bg-[var(--mahva-bg)] shadow-xs">
      {/* Top Announcement Strip (مثل نوار اطلاع‌رسانی انتخاب سنتر) */}
      <div className="bg-[var(--mahva-primary)] px-4 py-1.5 text-[11px] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Truck className="size-3.5 shrink-0 text-[var(--mahva-accent)]" />
            <span>ارسال رایگان به سراسر کشور برای سفارش‌های بالای ۳ میلیون تومان</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-white/90">
            <span className="flex items-center gap-1">
              <Phone className="size-3" />
              پشتیبانی و مشاوره پوست: ۰۲۱-۹۱۰۰۰۰۰۰
            </span>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg border border-[var(--mahva-border)] p-2 lg:hidden"
            aria-label="منو"
          >
            <Menu className="size-5" />
          </button>
          <Link href="/" className="shrink-0">
            <MahvaLogo />
          </Link>
        </div>

        {/* Search Input */}
        <form onSubmit={submitSearch} className="relative hidden md:block flex-1 max-w-xl">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در محصولات آرایشی، سرم، ضدآفتاب و برندها..."
            className="h-11 w-full rounded-xl border border-[var(--mahva-border)] bg-[var(--mahva-surface)] pr-10 pl-4 text-xs outline-none transition focus:border-[var(--mahva-primary)] focus:bg-white"
          />
          <Search className="size-4 text-[var(--mahva-muted)] absolute right-3.5 top-1/2 -translate-y-1/2" />
          {query.trim().length >= 2 && (results.length > 0 || searching) && (
            <div className="absolute top-full right-0 left-0 mt-1.5 rounded-xl border border-[var(--mahva-border)] bg-white p-2 shadow-xl z-50">
              {searching && <div className="p-2 text-xs text-[var(--mahva-muted)]">در حال جستجو...</div>}
              {results.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  onClick={() => setQuery('')}
                  className="flex items-center justify-between gap-2 rounded-lg p-2 hover:bg-[var(--mahva-surface)]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={p.primary_image || '/media/mahva/products/serum.webp'}
                      alt={p.title}
                      className="size-10 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{p.title}</div>
                      <div className="text-[11px] text-[var(--mahva-muted)]">{p.category_name} · {p.brand_name}</div>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[var(--mahva-primary)]">
                    {p.default_variant ? formatToman(p.default_variant.effective_price) : ''}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </form>

        {/* User Actions + Mini Cart (دقیقاً مشابه انتخاب سنتر) */}
        <div className="flex items-center gap-2.5">
          <Link
            href={user ? '/panel?tab=wishlist' : '/auth'}
            className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--mahva-border)] text-[var(--mahva-text)] hover:border-[var(--mahva-primary)] hover:text-[var(--mahva-primary)] transition"
            title="علاقه‌مندی‌ها"
          >
            <Heart className="size-4" />
          </Link>

          <Link
            href={user ? '/panel' : '/auth'}
            className="flex h-10 items-center gap-2 rounded-xl border border-[var(--mahva-border)] px-3 text-xs font-semibold hover:border-[var(--mahva-primary)] hover:text-[var(--mahva-primary)] transition"
          >
            <User className="size-4 text-[var(--mahva-primary)]" />
            <span className="hidden sm:inline">{user ? user.full_name || user.phone : 'ورود / ثبت‌نام'}</span>
          </Link>

          {/* Mini Cart Trigger & Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setCartOpen(true)}
            onMouseLeave={() => setCartOpen(false)}
          >
            <Link
              href="/cart"
              className="flex h-10 items-center gap-2 rounded-xl bg-[var(--mahva-primary)] px-3.5 text-xs font-bold text-white transition hover:bg-[var(--mahva-primary-dark)]"
            >
              <ShoppingBag className="size-4" />
              <span>سبد خرید</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-[var(--mahva-primary)]">
                {cartCount.toLocaleString('fa-IR')}
              </span>
            </Link>

            {cartOpen && (
              <div className="absolute left-0 top-full pt-2 w-80 z-50 hidden sm:block">
                <div className="rounded-2xl border border-[var(--mahva-border)] bg-white p-4 shadow-2xl space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold border-b border-[var(--mahva-border)] pb-2">
                    <span>{cartCount.toLocaleString('fa-IR')} کالا در سبد خرید</span>
                    <Link href="/cart" className="text-[var(--mahva-primary)]">مشاهده سبد خرید</Link>
                  </div>

                  {cart.length === 0 ? (
                    <p className="py-5 text-center text-xs text-[var(--mahva-muted)]">سبد خرید شما فعلاً خالی است.</p>
                  ) : (
                    <>
                      <div className="max-h-56 overflow-y-auto space-y-2">
                        {cart.map((item) => (
                          <div key={item.variantId} className="flex items-center justify-between gap-2 text-xs">
                            <img src={item.image} alt={item.title} className="size-11 rounded-lg object-cover shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-semibold">{item.title}</div>
                              <div className="text-[11px] text-[var(--mahva-muted)]">
                                {item.variantTitle} × {item.quantity}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.variantId)}
                              className="text-red-500 hover:text-red-600 p-1 cursor-pointer"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-[var(--mahva-border)] pt-2.5 flex items-center justify-between text-xs">
                        <span className="text-[var(--mahva-muted)]">مبلغ قابل پرداخت:</span>
                        <span className="font-black text-[var(--mahva-primary)]">{formatToman(cartSubtotal)}</span>
                      </div>
                      <Link
                        href="/cart"
                        className="block w-full rounded-xl bg-[var(--mahva-primary)] py-2.5 text-center text-xs font-bold text-white hover:bg-[var(--mahva-primary-dark)]"
                      >
                        مشاهده سبد خرید و تسویه حساب
                      </Link>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Mega Menu Navigation Row */}
      <nav className="hidden lg:block border-t border-[var(--mahva-border)]/70 bg-[var(--mahva-bg)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 text-xs font-medium">
          <div className="flex items-center gap-6">
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                className="flex items-center gap-1.5 py-3 font-bold text-[var(--mahva-text)] hover:text-[var(--mahva-primary)] cursor-pointer"
              >
                <Menu className="size-4 text-[var(--mahva-primary)]" />
                <span>دسته‌بندی کالاها</span>
                <ChevronDown className="size-3.5" />
              </button>

              {megaOpen && categories.length > 0 && (
                <div className="absolute right-0 top-full w-[760px] rounded-b-2xl border border-[var(--mahva-border)] bg-white shadow-2xl z-50 grid grid-cols-12 overflow-hidden">
                  {/* Root categories */}
                  <div className="col-span-4 border-l border-[var(--mahva-border)] bg-[var(--mahva-surface)] p-2 space-y-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        onMouseEnter={() => setActiveRootId(cat.id)}
                        onClick={() => setMegaOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-3 py-2.5 transition ${
                          activeRoot?.id === cat.id
                            ? 'bg-white font-bold text-[var(--mahva-primary)] shadow-xs'
                            : 'hover:bg-white/70'
                        }`}
                      >
                        <span>{cat.name}</span>
                        <span className="text-[11px] text-[var(--mahva-muted)]">{cat.products_count}</span>
                      </Link>
                    ))}
                  </div>

                  {/* Children & Grandchildren (دقیقاً درخت خانومی) */}
                  <div className="col-span-8 p-5 grid grid-cols-2 gap-5 max-h-[420px] overflow-y-auto">
                    {activeRoot?.children?.length ? (
                      activeRoot.children.map((sub) => (
                        <div key={sub.id} className="space-y-2">
                          <Link
                            href={`/category/${sub.slug}`}
                            onClick={() => setMegaOpen(false)}
                            className="block font-bold text-[var(--mahva-primary)] hover:underline"
                          >
                            {sub.name}
                          </Link>
                          <div className="space-y-1 pr-2 border-r border-[var(--mahva-border)]">
                            {sub.children?.map((leaf) => (
                              <Link
                                key={leaf.id}
                                href={`/category/${leaf.slug}`}
                                onClick={() => setMegaOpen(false)}
                                className="block py-0.5 text-[11px] text-[var(--mahva-muted)] hover:text-[var(--mahva-primary)]"
                              >
                                {leaf.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <Link
                        href={`/category/${activeRoot?.slug || 'skincare'}`}
                        onClick={() => setMegaOpen(false)}
                        className="text-sm font-bold text-[var(--mahva-primary)]"
                      >
                        مشاهده همه محصولات {activeRoot?.name}
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link href="/products?special_offer=true" className="flex items-center gap-1 py-3 text-[var(--mahva-accent-dark)] font-bold hover:opacity-80">
              <Sparkles className="size-3.5" />
              شگفت‌انگیزهای مهوا
            </Link>
            <Link href="/category/skincare" className="py-3 hover:text-[var(--mahva-primary)]">مراقبت پوست</Link>
            <Link href="/category/makeup" className="py-3 hover:text-[var(--mahva-primary)]">لوازم آرایشی</Link>
            <Link href="/category/fragrance" className="py-3 hover:text-[var(--mahva-primary)]">عطر و اسپری</Link>
            <Link href="/panel?tab=skin" className="py-3 hover:text-[var(--mahva-primary)]">پیشنهاد بر اساس نوع پوست</Link>
            <Link href="/about" className="py-3 hover:text-[var(--mahva-primary)]">درباره مهوا</Link>
          </div>

          <div className="text-[11px] text-[var(--mahva-muted)]">
            ضمانت اصالت ۱۰۰٪ کالاهای آرایشی و پوستی
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="h-full w-72 bg-white p-4 space-y-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--mahva-border)] pb-3">
              <MahvaLogo />
              <button type="button" onClick={() => setMobileMenuOpen(false)}>
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={(e) => { submitSearch(e); setMobileMenuOpen(false) }} className="relative">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی محصول..."
                className="h-10 w-full rounded-xl border border-[var(--mahva-border)] bg-[var(--mahva-surface)] pr-9 pl-3 text-xs"
              />
              <Search className="size-4 text-[var(--mahva-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
            </form>
            <div className="space-y-2 text-xs">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/category/${c.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg bg-[var(--mahva-surface)] px-3 py-2 font-bold"
                >
                  {c.name}
                </Link>
              ))}
              <Link href="/products?special_offer=true" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 font-semibold text-[var(--mahva-accent-dark)]">
                شگفت‌انگیزهای مهوا
              </Link>
              <Link href={user ? '/panel' : '/auth'} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 font-semibold">
                {user ? 'پنل کاربری و سابقه خرید' : 'ورود / ثبت‌نام'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
