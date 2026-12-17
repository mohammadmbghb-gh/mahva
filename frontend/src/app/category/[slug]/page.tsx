import { Suspense } from 'react'
import { apiRequest, type CategoryNode } from '@/lib/api'
import { CatalogListing } from '@/components/CatalogListing'

function findCategoryName(nodes: CategoryNode[], slug: string): string | null {
  for (const n of nodes) {
    if (n.slug === slug) return n.name
    if (n.children?.length) {
      const found = findCategoryName(n.children, slug)
      if (found) return found
    }
  }
  return null
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const decodedSlug = decodeURIComponent(slug)
  const tree = await apiRequest<CategoryNode[]>('catalog/categories/', { revalidate: 300 }).catch(() => [])
  const title = findCategoryName(tree, decodedSlug) || 'محصولات دسته‌بندی'

  return (
    <Suspense fallback={<div className="p-8 text-center text-xs">در حال بارگذاری...</div>}>
      <CatalogListing categorySlug={decodedSlug} pageTitle={title} />
    </Suspense>
  )
}
