import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

type CardsSkeletonProps = {
  /** آواتار/کاور گرد باشد (پروایدرها) یا مربعِ گرد‌گوشه (آلبوم/آهنگ) */
  round?: boolean
  /** تعداد کارت‌های skeleton (پیش‌فرض ۸) */
  count?: number
}

/* اسکلتون کارت‌ها برای حالت loading در نمای grid — هم‌ساختار با *GridCard */
export default function CardsSkeleton({ round = false, count = 8 }: CardsSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col gap-3 rounded-xl border border-border-soft bg-card/55 p-4"
        >
          <div className="flex items-start gap-3">
            <Skeleton className={cn('size-14 shrink-0', round ? 'rounded-full' : 'rounded-xl')} />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
          <div className="flex gap-1.5">
            <Skeleton className="h-5 w-14 rounded-full" />
            <Skeleton className="h-5 w-10 rounded-full" />
          </div>
          <div className="flex items-center justify-between border-t border-border-soft pt-3">
            <Skeleton className="h-4 w-12" />
            <div className="flex gap-1.5">
              <Skeleton className="size-8 rounded-md" />
              <Skeleton className="size-8 rounded-md" />
              <Skeleton className="size-8 rounded-md" />
            </div>
          </div>
        </div>
      ))}
    </>
  )
}
