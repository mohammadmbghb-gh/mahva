import { apiRequest, type BrandItem, type ProductSummary } from '@/lib/api'
import { HomeClient } from '@/components/HomeClient'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [offersRes, bestRes, skincareRes, brands] = await Promise.all([
    apiRequest<{ results: ProductSummary[] }>('catalog/products/?special_offer=true').catch(() => ({ results: [] })),
    apiRequest<{ results: ProductSummary[] }>('catalog/products/?ordering=bestseller').catch(() => ({ results: [] })),
    apiRequest<{ results: ProductSummary[] }>('catalog/products/?category=skincare').catch(() => ({ results: [] })),
    apiRequest<BrandItem[]>('catalog/brands/').catch(() => []),
  ])

  return (
    <HomeClient
      specialOffers={offersRes.results}
      bestsellers={bestRes.results}
      skincareProducts={skincareRes.results}
      brands={brands}
    />
  )
}
