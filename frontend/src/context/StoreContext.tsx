'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest, type ProductSummary, type ProductVariant, type UserProfile } from '@/lib/api'

export const FREE_SHIPPING_THRESHOLD = 3_000_000
export const SHIPPING_FLAT_COST = 65_000

export interface CartItem {
  productId: number
  slug: string
  title: string
  image: string
  variantId: number
  variantTitle: string
  colorHex?: string
  unitPrice: number
  originalPrice: number
  stock: number
  quantity: number
}

interface StoreContextValue {
  cart: CartItem[]
  cartCount: number
  cartSubtotal: number
  shippingCost: number
  freeShippingRemaining: number
  addToCart: (product: ProductSummary, variant: ProductVariant, qty?: number) => void
  updateQuantity: (variantId: number, qty: number) => void
  removeFromCart: (variantId: number) => void
  clearCart: () => void

  token: string | null
  user: UserProfile | null
  authReady: boolean
  setSession: (token: string, user: UserProfile) => void
  refreshUser: () => Promise<void>
  logout: () => void

  toast: string | null
  showToast: (msg: string) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800)
  }, [])

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('mahva_cart_v1')
      if (savedCart) setCart(JSON.parse(savedCart))
      const savedToken = localStorage.getItem('mahva_token_v1')
      if (savedToken) {
        setToken(savedToken)
        apiRequest<UserProfile>('accounts/me/', { token: savedToken })
          .then((profile) => setUser(profile))
          .catch(() => {
            localStorage.removeItem('mahva_token_v1')
            setToken(null)
          })
          .finally(() => setAuthReady(true))
      } else {
        setAuthReady(true)
      }
    } catch {
      setAuthReady(true)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('mahva_cart_v1', JSON.stringify(cart))
    } catch {
      // ignore storage errors
    }
  }, [cart])

  const addToCart = useCallback(
    (product: ProductSummary, variant: ProductVariant, qty = 1) => {
      if (variant.stock <= 0) {
        showToast('متاسفانه این تنوع در حال حاضر ناموجود است.')
        return
      }
      setCart((prev) => {
        const existing = prev.find((it) => it.variantId === variant.id)
        if (existing) {
          const nextQty = Math.min(variant.stock, existing.quantity + qty)
          return prev.map((it) => (it.variantId === variant.id ? { ...it, quantity: nextQty } : it))
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            title: product.title,
            image: product.primary_image || '/media/mahva/products/serum.webp',
            variantId: variant.id,
            variantTitle: variant.title,
            colorHex: variant.color_hex,
            unitPrice: variant.effective_price,
            originalPrice: variant.price,
            stock: variant.stock,
            quantity: Math.min(variant.stock, qty),
          },
        ]
      })
      showToast(`«${product.title}» به سبد خرید اضافه شد.`)
    },
    [showToast]
  )

  const updateQuantity = useCallback((variantId: number, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((it) => it.variantId !== variantId)
      return prev.map((it) =>
        it.variantId === variantId ? { ...it, quantity: Math.min(it.stock, qty) } : it
      )
    })
  }, [])

  const removeFromCart = useCallback((variantId: number) => {
    setCart((prev) => prev.filter((it) => it.variantId !== variantId))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const setSession = useCallback((newToken: string, profile: UserProfile) => {
    localStorage.setItem('mahva_token_v1', newToken)
    setToken(newToken)
    setUser(profile)
  }, [])

  const refreshUser = useCallback(async () => {
    if (!token) return
    const profile = await apiRequest<UserProfile>('accounts/me/', { token })
    setUser(profile)
  }, [token])

  const logout = useCallback(() => {
    localStorage.removeItem('mahva_token_v1')
    setToken(null)
    setUser(null)
    showToast('از حساب کاربری خارج شدید.')
  }, [showToast])

  const cartCount = useMemo(() => cart.reduce((sum, it) => sum + it.quantity, 0), [cart])
  const cartSubtotal = useMemo(() => cart.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0), [cart])
  const shippingCost = cartSubtotal === 0 || cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_COST
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal)

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        shippingCost,
        freeShippingRemaining,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        token,
        user,
        authReady,
        setSession,
        refreshUser,
        logout,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 left-5 z-50 rounded-xl bg-[var(--mahva-primary)] px-4 py-3 text-xs font-medium text-white shadow-xl">
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
