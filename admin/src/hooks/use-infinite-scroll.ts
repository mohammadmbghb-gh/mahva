import { useEffect, useRef } from 'react'

interface UseInfiniteScrollOptions {
  /** آیا صفحهٔ بعدی وجود دارد؟ (از react-query) */
  hasNextPage: boolean
  /** آیا هم‌اکنون در حال واکشی صفحهٔ بعدی هستیم؟ — جلوی فراخوانی تکراری را می‌گیرد */
  isFetchingNextPage: boolean
  /** واکشی صفحهٔ بعدی (query.fetchNextPage) */
  fetchNextPage: () => void
  /** فعال/غیرفعال‌سازی observer (مثلاً وقتی هنوز لودِ اولیه تمام نشده) */
  enabled?: boolean
  /** فاصلهٔ پیش‌بارگذاری تا قبل از رسیدن واقعی به sentinel */
  rootMargin?: string
}

/**
 * Infinite scroll با IntersectionObserver روی یک عنصر sentinel.
 *
 * ref برگشتی را به یک عنصر نامرئی در انتهای لیست بدهید؛ هر وقت آن عنصر وارد
 * دید شد و صفحهٔ بعدی موجود بود (و در حال واکشی نبودیم)، fetchNextPage صدا
 * زده می‌شود. (هم‌الگو با IntersectionObserverِ CollectionPanel.)
 */
export function useInfiniteScroll({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  enabled = true,
  rootMargin = '320px',
}: UseInfiniteScrollOptions) {
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !enabled) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      { rootMargin },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [enabled, hasNextPage, isFetchingNextPage, fetchNextPage, rootMargin])

  return sentinelRef
}
