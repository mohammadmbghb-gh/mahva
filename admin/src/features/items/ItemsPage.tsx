import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getSampleItems, deleteSampleItem } from '@/services/sample-api'
import { Ic } from '@/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'
import TablePagination from '@/components/shared/TablePagination'
import TableRowsSkeleton from '@/components/shared/TableRowsSkeleton'
import DeleteConfirmDialog from '@/components/shared/DeleteConfirmDialog'
import SampleItemModal from './SampleItemModal'
import { usePanelRouting } from '@/hooks/use-panel-routing'
import type { SampleItem } from '@/types'

export default function ItemsPage() {
  const queryClient = useQueryClient()
  const { openPanel, openModal, closeModal, activeModal } = usePanelRouting()

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<SampleItem | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['items', { page, search }],
    queryFn: () => getSampleItems({ page, pageSize: 10, search }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteSampleItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] })
      setDeleteTarget(null)
    },
  })

  const isItemModalOpen = activeModal?.type === 'item'

  const statusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20">منتشر شده</Badge>
      case 'draft':
        return <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/20">پیش‌نویس</Badge>
      default:
        return <Badge className="bg-grey-4/40 text-grey-3 border-grey-4">بایگانی</Badge>
    }
  }

  return (
    <div className="space-y-5 pt-2">
      {/* هدر صفحه */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">مدیریت آیتم‌ها (الگوی CRUD)</h1>
          <p className="mt-0.5 text-xs text-grey-3">
            نمونه کامل صفحه مدیریت داده با جدول، فیلتر، مودال و نمایش کشویی جزئیات
          </p>
        </div>
        <Button onClick={() => openModal('item', 'new')} className="gap-2">
          <Ic name="plus" className="size-4" />
          افزودن آیتم جدید
        </Button>
      </div>

      {/* جستجو و ابزار */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border-soft bg-card/40 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Ic name="search" className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-grey-3" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="جستجوی عنوان یا دسته..."
            className="ps-9 text-xs"
          />
        </div>
        <div className="text-xs text-grey-3">
          مجموع: <span className="font-bold text-foreground">{data?.total || 0}</span> مورد
        </div>
      </div>

      {/* جدول داده‌ها */}
      <div className="overflow-hidden rounded-2xl border border-border-soft bg-card/40">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12 text-center">#</TableHead>
              <TableHead>عنوان آیتم</TableHead>
              <TableHead>دسته‌بندی</TableHead>
              <TableHead>ارزش / مبلغ</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>تاریخ ثبت</TableHead>
              <TableHead className="w-24 text-center">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRowsSkeleton cols={7} rows={5} />
            ) : !data?.items || data.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-xs text-grey-3">
                  موردی یافت نشد.
                </TableCell>
              </TableRow>
            ) : (
              data.items.map((item, idx) => (
                <TableRow
                  key={item.id}
                  className="cursor-pointer transition-colors hover:bg-white/4"
                  onClick={() => openPanel('item', item.id)}
                >
                  <TableCell className="text-center text-xs text-grey-4 font-mono">
                    {(page - 1) * 10 + idx + 1}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-foreground text-xs">{item.title}</div>
                    {item.description && (
                      <div className="line-clamp-1 text-[11px] text-grey-3 mt-0.5 max-w-sm">
                        {item.description}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-grey-2">
                    <span className="rounded-md bg-white/4 px-2 py-0.5 text-xs">
                      {item.category}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs font-medium text-foreground">
                    {item.price ? `${item.price.toLocaleString('fa-IR')} تومان` : 'رایگان'}
                  </TableCell>
                  <TableCell>{statusBadge(item.status)}</TableCell>
                  <TableCell className="text-xs text-grey-3">{item.createdAt}</TableCell>
                  <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-grey-3 hover:text-foreground"
                        title="مشاهده در پنل چپ"
                        onClick={() => openPanel('item', item.id)}
                      >
                        <Ic name="eye" className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-grey-3 hover:text-foreground"
                        title="ویرایش در مودال"
                        onClick={() => openModal('item', item.id)}
                      >
                        <Ic name="pencil" className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-rose-400/80 hover:bg-rose-500/10 hover:text-rose-400"
                        title="حذف"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Ic name="trash" className="size-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {data && data.totalPages > 1 && (
          <div className="p-3 border-t border-border-soft">
            <TablePagination
              currentPage={page}
              totalPages={data.totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {/* مودال ایجاد / ویرایش */}
      <SampleItemModal
        open={isItemModalOpen}
        itemId={activeModal?.id}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeModal()
        }}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['items'] })
        }}
      />

      {/* دیالوگ تأیید حذف */}
      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`آیا از حذف "${deleteTarget?.title}" اطمینان دارید؟`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMutation.mutate(deleteTarget.id)
          }
        }}
      />
    </div>
  )
}
