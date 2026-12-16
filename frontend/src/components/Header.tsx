'use client'

import React, { useEffect, useRef, useState } from 'react'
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
  const [searchFocused, setSearchFocused] = useState(false)

  const searchRef = useRef<HTMLFormElement>(null)
  const megaRef = useRef<HTMLDivElement>(null)
  const cartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false)
        setCartOpen(false)
        setMobileMenuOpen(false)
        setSearchFocused(false)
      }
    }
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false)
      }
      if (megaRef.current && !megaRef.current.contains(target)) {
        setMegaOpen(false)
      }
      if (cartRef.current && !cartRef.current.contains(target)) {
        setCartOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onMouseDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onMouseDown)
    }
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileMenuOpen])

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
            <Truck className="size-3.5 shrink-0 text-[var(--mahva-accent)]" aria-hidden="true" />
            <span>ارسال رایگان به سراسر کشور برای سفارش‌های بالای ۳ میلیون تومان</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-white/90">
            <span className="flex items-center gap-1 tabular-nums">
              <Phone className="size-3" aria-hidden="true" />
              پشتیبانی و مشاوره پوست: ۰۲۱-۹۱۰۰۰۰۰۰
            </span>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg border border-[var(--mahva-border)] p-2 lg:hidden cursor-pointer"
            aria-label="باز کردن منوی ناوبری"
            aria-expanded={mobileMenuOpen}
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <Link href="/" className="shrink-0" aria-label="صفحه اصلی فروشگاه مهوا">
            <MahvaLogo />
          </Link>
        </div>

        {/* Search Input */}
        <form ref={searchRef} onSubmit={submitSearch} className="relative hidden md:block flex-1 max-w-xl" role="search">
          <input
            type="search"
            name="search"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setQuery(e.target.value)
              setSearchFocused(true)
            }}
            aria-label="جستجو در محصولات آرایشی و مراقبت پوست"
            placeholder="جستجو در محصولات آرایشی، سرم، ضدآفتاب و برندها…"
            className="h-11 w-full rounded-xl border border-[var(--mahva-border)] bg-[var(--mahva-surface)] pr-10 pl-4 text-xs transition-[border-color,background-color,box-shadow] focus:border-[var(--mahva-primary)] focus:bg-white focus-visible:ring-2 focus-visible:ring-[var(--mahva-primary)]/25"
          />
          <Search className="size-4 text-[var(--mahva-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          {searchFocused && query.trim().length >= 2 && (results.length > 0 || searching) && (
            <div
              aria-live="polite"
              className="absolute top-full right-0 left-0 mt-1.5 rounded-xl border border-[var(--mahva-border)] bg-white p-2 shadow-xl z-50"
            >
              {searching && <div className="p-2 text-xs text-[var(--mahva-muted)]">در حال جستجو…</div>}
              {results.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  onClick={() => {
                    setQuery('')
                    setSearchFocused(false)
                  }}
                  className="flex items-center justify-between gap-2 rounded-lg p-2 hover:bg-[var(--mahva-surface)]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={p.primary_image || '/media/mahva/products/serum.webp'}
                      alt={p.title}
                      width={40}
                      height={40}
                      className="size-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{p.title}</div>
                      <div className="text-[11px] text-[var(--mahva-muted)]">{p.category_name} · {p.brand_name}</div>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold tabular-nums text-[var(--mahva-primary)]">
                    {p.default_variant ? formatToman(p.default_variant.effective_price) : ''}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </form>

        {/* User Actions + Mini Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            href={user ? '/panel?tab=wishlist' : '/auth'}
            aria-label="علاقه‌مندی‌ها"
            className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--mahva-border)] text-[var(--mahva-text)] hover:border-[var(--mahva-primary)] hover:text-[var(--mahva-primary)] transition-colors"
            title="علاقه‌مندی‌ها"
          >
            <Heart className="size-4" aria-hidden="true" />
          </Link>

          <Link
            href={user ? '/panel' : '/auth'}
            aria-label={user ? user.full_name || user.phone : 'ورود / ثبت‌نام'}
            className="flex h-10 items-center gap-2 rounded-xl border border-[var(--mahva-border)] px-2.5 sm:px-3 text-xs font-semibold hover:border-[var(--mahva-primary)] hover:text-[var(--mahva-primary)] transition-colors whitespace-nowrap"
          >
            <User className="size-4 text-[var(--mahva-primary)]" aria-hidden="true" />
            <span className="hidden sm:inline">{user ? user.full_name || user.phone : 'ورود / ثبت‌نام'}</span>
          </Link>

          {/* Mini Cart Trigger & Dropdown */}
          <div
            ref={cartRef}
            className="relative"
            onMouseEnter={() => setCartOpen(true)}
            onMouseLeave={() => setCartOpen(false)}
          >
            <Link
              href="/cart"
              aria-expanded={cartOpen}
              className="flex h-10 items-center gap-1.5 sm:gap-2 rounded-xl bg-[var(--mahva-primary)] px-2.5 sm:px-3.5 text-xs font-bold text-white transition-colors hover:bg-[var(--mahva-primary-dark)] whitespace-nowrap"
            >
              <ShoppingBag className="size-4 shrink-0" aria-hidden="true" />
              <span className="hidden xs:inline sm:inline">سبد خرید</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-white text-[11px] font-black tabular-nums text-[var(--mahva-primary)]">
                {cartCount.toLocaleString('fa-IR')}
              </span>
            </Link>

            {cartOpen && (
              <div className="absolute left-0 top-full pt-2 w-80 z-50 hidden sm:block">
                <div className="rounded-2xl border border-[var(--mahva-border)] bg-white p-4 shadow-2xl space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold border-b border-[var(--mahva-border)] pb-2">
                    <span className="tabular-nums">{cartCount.toLocaleString('fa-IR')} کالا در سبد خرید</span>
                    <Link href="/cart" onClick={() => setCartOpen(false)} className="text-[var(--mahva-primary)] hover:underline">
                      مشاهده سبد خرید
                    </Link>
                  </div>

                  {cart.length === 0 ? (
                    <p className="py-5 text-center text-xs text-[var(--mahva-muted)]">سبد خرید شما فعلاً خالی است.</p>
                  ) : (
                    <>
                      <div className="max-h-56 overflow-y-auto overscroll-contain space-y-2">
                        {cart.map((item) => (
                          <div key={item.variantId} className="flex items-center justify-between gap-2 text-xs">
                            <img
                              src={item.image}
                              alt={item.title}
                              width={44}
                              height={44}
                              className="size-11 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-semibold">{item.title}</div>
                              <div className="text-[11px] tabular-nums text-[var(--mahva-muted)]">
                                {item.variantTitle} × {item.quantity.toLocaleString('fa-IR')}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.variantId)}
                              aria-label={`حذف ${item.title} از سبد خرید`}
                              className="text-red-500 hover:text-red-600 p-1.5 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-[var(--mahva-border)] pt-2.5 flex items-center justify-between text-xs">
                        <span className="text-[var(--mahva-muted)]">مبلغ قابل پرداخت:</span>
                        <span className="font-black tabular-nums text-[var(--mahva-primary)]">{formatToman(cartSubtotal)}</span>
                      </div>
                      <Link
                        href="/cart"
                        onClick={() => setCartOpen(false)}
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
      <nav aria-label="منوی اصلی فروشگاه" className="hidden lg:block border-t border-[var(--mahva-border)]/70 bg-[var(--mahva-bg)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 text-xs font-medium">
          <div className="flex items-center gap-6">
            <div
              ref={megaRef}
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-controls="mega-menu-panel"
                onClick={() => setMegaOpen((v) => !v)}
                className="flex items-center gap-1.5 py-3 font-bold text-[var(--mahva-text)] hover:text-[var(--mahva-primary)] cursor-pointer"
              >
                <Menu className="size-4 text-[var(--mahva-primary)]" aria-hidden="true" />
                <span>دسته‌بندی کالاها</span>
                <ChevronDown className={`size-3.5 transition-transform ${megaOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              {megaOpen && categories.length > 0 && (
                <div
                  id="mega-menu-panel"
                  className="absolute right-0 top-full w-[760px] rounded-b-2xl border border-[var(--mahva-border)] bg-white shadow-2xl z-50 grid grid-cols-12 overflow-hidden"
                >
                  {/* Root categories */}
                  <div className="col-span-4 border-l border-[var(--mahva-border)] bg-[var(--mahva-surface)] p-2 space-y-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        onMouseEnter={() => setActiveRootId(cat.id)}
                        onFocus={() => setActiveRootId(cat.id)}
                        onClick={() => setMegaOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors ${
                          activeRoot?.id === cat.id
                            ? 'bg-white font-bold text-[var(--mahva-primary)] shadow-xs'
                            : 'hover:bg-white/70'
                        }`}
                      >
                        <span>{cat.name}</span>
                        <span className="text-[11px] tabular-nums text-[var(--mahva-muted)]">
                          {cat.products_count.toLocaleString('fa-IR')}
                        </span>
                      </Link>
                    ))}
                  </div>

                  {/* Children & Grandchildren */}
                  <div className="col-span-8 p-5 grid grid-cols-2 gap-5 max-h-[420px] overflow-y-auto overscroll-contain">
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
              <Sparkles className="size-3.5" aria-hidden="true" />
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
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="منوی ناوبری فروشگاه"
        >
          <div
            className="h-full w-72 bg-white p-4 space-y-4 overflow-y-auto overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--mahva-border)] pb-3">
              <MahvaLogo />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="بستن منو"
                className="rounded-lg p-1.5 hover:bg-[var(--mahva-surface)] cursor-pointer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={(e) => { submitSearch(e); setMobileMenuOpen(false) }} className="relative" role="search">
              <input
                type="search"
                name="mobileSearch"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="جستجوی محصول"
                placeholder="جستجوی محصول…"
                className="h-10 w-full rounded-xl border border-[var(--mahva-border)] bg-[var(--mahva-surface)] pr-9 pl-3 text-xs"
              />
              <Search className="size-4 text-[var(--mahva-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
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
