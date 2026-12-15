import { useQuery } from '@tanstack/react-query'
import { getSampleItem } from '@/services/sample-api'
import PanelHeader from '@/components/shared/PanelHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Ic } from '@/icons'
import { usePanelRouting } from '@/hooks/use-panel-routing'

interface SampleDetailPanelProps {
  id?: string
  onClose: () => void
}

export default function SampleDetailPanel({ id, onClose }: SampleDetailPanelProps) {
  const { openModal } = usePanelRouting()
  const { data: item, isLoading, error } = useQuery({
    queryKey: ['sample-item', id],
    queryFn: () => getSampleItem(id || 'item-1'),
    enabled: Boolean(id),
  })

  if (isLoading) {
    return (
      <div className="flex h-full flex-col p-5 space-y-4">
        <PanelHeader title="جزئیات آیتم" onClose={onClose} />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="flex h-full flex-col p-5">
        <PanelHeader title="خطا" onClose={onClose} />
        <div className="flex flex-1 items-center justify-center text-sm text-grey-3">
          آیتم مورد نظر یافت نشد.
        </div>
      </div>
    )
  }

  const statusBadge = {
    published: <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/25">منتشر شده</Badge>,
    draft: <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/25">پیش‌نویس</Badge>,
    archived: <Badge className="bg-grey-4/40 text-grey-3 border-grey-4">بایگانی شده</Badge>,
  }[item.status]

  return (
    <div className="flex h-full flex-col overflow-y-auto p-5">
      <PanelHeader title="مشاهده جزئیات" onClose={onClose} />

      <div className="mt-5 rounded-xl border border-border-soft bg-card/60 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-primary font-medium">{item.category}</span>
          {statusBadge}
        </div>
        <h3 className="mt-2 text-base font-bold text-foreground">{item.title}</h3>
        {item.description && (
          <p className="mt-2 text-xs text-grey-2 leading-relaxed">{item.description}</p>
        )}
      </div>

      <div className="mt-4 space-y-3 rounded-xl border border-border-soft bg-card/40 p-4 text-xs">
        <div className="flex items-center justify-between py-1 border-b border-border-soft">
          <span className="text-grey-3">مبلغ / ارزش</span>
          <span className="font-semibold text-foreground">
            {item.price ? `${item.price.toLocaleString('fa-IR')} تومان` : 'رایگان'}
          </span>
        </div>
        <div className="flex items-center justify-between py-1 border-b border-border-soft">
          <span className="text-grey-3">تاریخ ثبت</span>
          <span className="font-medium text-foreground">{item.createdAt}</span>
        </div>
        <div className="flex items-center justify-between py-1">
          <span className="text-grey-3">آخرین بروزرسانی</span>
          <span className="font-medium text-foreground">{item.updatedAt}</span>
        </div>
      </div>

      {item.tags && item.tags.length > 0 && (
        <div className="mt-4 rounded-xl border border-border-soft bg-card/40 p-4">
          <span className="text-xs font-semibold text-grey-3 block mb-2">برچسب‌ها</span>
          <div className="flex flex-wrap gap-1.5">
            {item.tags.map((t) => (
              <span key={t} className="rounded-md bg-white/6 px-2 py-0.5 text-[11px] text-grey-2">
                #{t}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto pt-6 flex items-center gap-2">
        <Button
          className="flex-1 gap-2"
          onClick={() => {
            onClose()
            openModal('item', item.id)
          }}
        >
          <Ic name="pencil" className="size-4" />
          ویرایش آیتم
        </Button>
        <Button variant="outline" onClick={onClose}>
          بستن
        </Button>
      </div>
    </div>
  )
}
