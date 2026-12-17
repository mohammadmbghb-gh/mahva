import { apiRequest, type BrandItem, type ProductSummary } from '@/lib/api'
import { HomeClient } from '@/components/HomeClient'

export const revalidate = 60

export default async function HomePage() {
  const [offersRes, bestRes, skincareRes, brands] = await Promise.all([
    apiRequest<{ results: ProductSummary[] }>('catalog/products/?special_offer=true&page_size=4', { revalidate: 60 }).catch(() => ({ results: [] })),
    apiRequest<{ results: ProductSummary[] }>('catalog/products/?ordering=bestseller&page_size=8', { revalidate: 60 }).catch(() => ({ results: [] })),
    apiRequest<{ results: ProductSummary[] }>('catalog/products/?category=skincare&page_size=4', { revalidate: 60 }).catch(() => ({ results: [] })),
    apiRequest<BrandItem[]>('catalog/brands/', { revalidate: 300 }).catch(() => []),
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
