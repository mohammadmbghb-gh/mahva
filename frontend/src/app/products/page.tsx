import { Suspense } from 'react'
import { CatalogListing } from '@/components/CatalogListing'

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs">در حال بارگذاری...</div>}>
      <CatalogListing pageTitle="همه محصولات آرایشی و مراقبت پوست مهوا" />
    </Suspense>
  )
}
