import { useEffect } from 'react'
import type { CarouselApi } from '@/components/ui/carousel'

interface UseCarouselInfiniteOptions {
  /** آیا صفحهٔ بعدی وجود دارد؟ (از react-query) */
  hasNextPage: boolean
  /** آیا هم‌اکنون در حال واکشی صفحهٔ بعدی هستیم؟ */
  isFetchingNextPage: boolean
  /** واکشی صفحهٔ بعدی (query.fetchNextPage) */
  fetchNextPage: () => void
  /** نسبتِ پیشرفتِ اسکرول که از آن به بعد صفحهٔ بعد prefetch می‌شود (۰..۱) */
  threshold?: number
}

/**
 * Infinite scroll برای کاروسلِ embla — هنگام نزدیک‌شدنِ کاروسل به انتها
 * (scrollProgress ≥ threshold)، اگر صفحهٔ بعدی موجود بود و در حال واکشی نبودیم،
 * fetchNextPage صدا زده می‌شود.
 *
 * api را با prop `setApi` از <Carousel> بگیرید. embla به‌صورت پیش‌فرض
 * (watchSlides) با افزوده‌شدن اسلایدهای جدید خودش reInit می‌کند.
 */
export function useCarouselInfinite(
  api: CarouselApi | undefined,
  { hasNextPage, isFetchingNextPage, fetchNextPage, threshold = 0.6 }: UseCarouselInfiniteOptions,
) {
  useEffect(() => {
    if (!api) return

    const maybeFetch = () => {
      if (hasNextPage && !isFetchingNextPage && api.scrollProgress() >= threshold) {
        fetchNextPage()
      }
    }

    api.on('select', maybeFetch)
    api.on('settle', maybeFetch)
    return () => {
      api.off('select', maybeFetch)
      api.off('settle', maybeFetch)
    }
  }, [api, hasNextPage, isFetchingNextPage, fetchNextPage, threshold])
}
