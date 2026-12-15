import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { TableRow, TableCell } from '@/components/ui/table'

/* ──────────────────────────────────────────────────────────────────────────
 * Skeleton ردیف‌های جدول — قابل‌استفادهٔ مجدد در همهٔ جدول‌های مدیریتی.
 * فقط داخل <TableBody> رندر می‌شود تا هدر/فیلتر/فوتر ثابت بمانند و ساختار نپرد.
 *
 * هر ستون با یک descriptor توصیف می‌شود؛ تعداد و ترتیب ستون‌ها باید با هدر
 * جدول یکی باشد:
 *   <TableBody>
 *     {isLoading ? <TableRowsSkeleton columns={COLS} /> : rows.map(...)}
 *   </TableBody>
 * ────────────────────────────────────────────────────────────────────────── */

export type SkeletonCell =
  /** ستون شماره/ردیف — باریک */
  | { type: 'index' }
  /** متن ساده با عرض دلخواه (پیش‌فرض w-20) */
  | { type: 'text'; w?: string }
  /** سلول هویت: تصویر/آواتار + دو خط متن (عنوان + زیرعنوان) */
  | { type: 'media'; round?: boolean; lines?: [string, string]; size?: string }
  /** یک badge گرد */
  | { type: 'badge'; w?: string }
  /** چند تگ/زبان کنار هم */
  | { type: 'tags'; count?: number }
  /** دکمه‌های اکشن مربعی */
  | { type: 'actions'; count?: number }

function CellSkeleton({ cell }: { cell: SkeletonCell }) {
  switch (cell.type) {
    case 'index':
      return <Skeleton className="h-4 w-5" />
    case 'text':
      return <Skeleton className={cn('h-4', cell.w ?? 'w-20')} />
    case 'media':
      return (
        <div className="flex items-center gap-3">
          <Skeleton className={cn('shrink-0', cell.size ?? 'size-10', cell.round ? 'rounded-full' : 'rounded-lg')} />
          <div className="space-y-2">
            <Skeleton className={cn('h-3', cell.lines?.[0] ?? 'w-32')} />
            <Skeleton className={cn('h-3', cell.lines?.[1] ?? 'w-20')} />
          </div>
        </div>
      )
    case 'badge':
      return <Skeleton className={cn('h-5 rounded-full', cell.w ?? 'w-14')} />
    case 'tags':
      return (
        <div className="flex gap-1">
          {Array.from({ length: cell.count ?? 2 }).map((_, i) => (
            <Skeleton key={i} className="h-5 w-8 rounded-full" />
          ))}
        </div>
      )
    case 'actions':
      return (
        <div className="flex gap-1.5">
          {Array.from({ length: cell.count ?? 3 }).map((_, i) => (
            <Skeleton key={i} className="size-8 rounded-md" />
          ))}
        </div>
      )
  }
}

type TableRowsSkeletonProps = {
  /** descriptor هر ستون — به ترتیب ستون‌های جدول */
  columns?: SkeletonCell[]
  /** یا تعداد ستون‌های ساده */
  cols?: number
  /** تعداد ردیف‌های skeleton (پیش‌فرض ۸) */
  rows?: number
}

export default function TableRowsSkeleton({ columns, cols, rows = 8 }: TableRowsSkeletonProps) {
  const finalCols: SkeletonCell[] =
    columns ?? Array.from({ length: cols ?? 5 }, () => ({ type: 'text' as const }))

  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <TableRow key={r} className="hover:bg-transparent">
          {finalCols.map((cell, c) => (
            <TableCell key={c}>
              <CellSkeleton cell={cell} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  )
}
