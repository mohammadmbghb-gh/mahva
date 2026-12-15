import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { RouteProgressStart, PageReady } from './nprogress'
import RequireAuth from '@/features/auth/RequireAuth'

const LoginPage = lazy(() => import('@/features/auth/LoginPage'))
const DashboardHome = lazy(() => import('@/features/mahva/MahvaDashboardHome'))
const OrdersPage = lazy(() => import('@/features/mahva/OrdersPage'))
const ProductsPage = lazy(() => import('@/features/mahva/ProductsPage'))
const CategoriesPage = lazy(() => import('@/features/mahva/CategoriesPage'))
const UsersPage = lazy(() => import('@/features/mahva/AdminUsersPage'))
const CouponsPage = lazy(() => import('@/features/mahva/CouponsPage'))
const ReviewsPage = lazy(() => import('@/features/mahva/ReviewsPage'))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'))

export default function AppRouter() {
  return (
    <>
      <RouteProgressStart />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/login" element={<PageReady><LoginPage /></PageReady>} />

          <Route element={<RequireAuth><Outlet /></RequireAuth>}>
            <Route path="/" element={<PageReady><DashboardHome /></PageReady>} />
            <Route path="/orders" element={<PageReady><OrdersPage /></PageReady>} />
            <Route path="/products" element={<PageReady><ProductsPage /></PageReady>} />
            <Route path="/categories" element={<PageReady><CategoriesPage /></PageReady>} />
            <Route path="/users" element={<PageReady><UsersPage /></PageReady>} />
            <Route path="/coupons" element={<PageReady><CouponsPage /></PageReady>} />
            <Route path="/reviews" element={<PageReady><ReviewsPage /></PageReady>} />
            <Route path="/settings" element={<PageReady><SettingsPage /></PageReady>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  )
}
