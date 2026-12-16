import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ic } from '@/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  fetchAdminOrders,
  formatToman,
  updateOrderStatus,
  type AdminOrder,
} from '@/services/mahva-admin-api'

const ORDER_STATUSES = [
  { value: '', label: 'همه وضعیت‌ها' },
  { value: 'pending_payment', label: 'در انتظار پرداخت' },
  { value: 'paid', label: 'پرداخت‌شده' },
  { value: 'processing', label: 'در حال آماده‌سازی' },
  { value: 'shipped', label: 'ارسال‌شده' },
  { value: 'delivered', label: 'تحویل داده‌شده' },
  { value: 'cancelled', label: 'لغوشده' },
]

export default function OrdersPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null)

  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['mahva-admin-orders', search, statusFilter],
    queryFn: () => fetchAdminOrders(search, statusFilter),
  })

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => updateOrderStatus(id, status),
    onSuccess: (updated) => {
      setErrorMsg(null)
      qc.invalidateQueries({ queryKey: ['mahva-admin-orders'] })
      qc.invalidateQueries({ queryKey: ['mahva-admin-dashboard'] })
      if (selectedOrder?.id === updated.id) setSelectedOrder(updated)
    },
    onError: (err: Error) => setErrorMsg(err.message || 'تغییر وضعیت سفارش ناموفق بود.'),
  })

  return (
    <div className="space-y-5 pt-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-foreground">مدیریت سفارش‌های مهوا</h1>
          <p className="text-xs text-grey-3 mt-0.5">بررسی فاکتورها، آدرس ارسال و تغییر وضعیت پردازش سفارش</p>
        </div>
      </div>

      {(errorMsg || isError) && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <span>{errorMsg || (error as Error)?.message || 'خطا در دریافت سفارش‌ها از سرور.'}</span>
          {errorMsg && (
            <button type="button" onClick={() => setErrorMsg(null)} className="px-2 font-bold cursor-pointer">
              ×
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Ic name="search" className="size-4 text-grey-3 absolute right-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی شماره سفارش، نام یا موبایل..."
            className="pr-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-border bg-card px-3 text-xs text-foreground"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border-soft bg-card/60">
        <table className="w-full text-right text-xs">
          <thead className="border-b border-border-soft text-grey-3">
            <tr>
              <th className="p-3">شماره سفارش</th>
              <th className="p-3">مشتری / گیرنده</th>
              <th className="p-3">شهر</th>
              <th className="p-3">مبلغ کل</th>
              <th className="p-3">هزینه ارسال</th>
              <th className="p-3">وضعیت</th>
              <th className="p-3">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-soft/60">
            {(data?.results ?? []).map((order) => (
              <tr key={order.id} className="hover:bg-white/[0.02]">
                <td className="p-3 font-mono font-bold text-foreground" dir="ltr">{order.order_number}</td>
                <td className="p-3">
                  <div className="font-semibold text-foreground">{order.recipient_name}</div>
                  <div className="text-[11px] text-grey-3" dir="ltr">{order.recipient_phone}</div>
                </td>
                <td className="p-3 text-grey-2">{order.province} - {order.city}</td>
                <td className="p-3 font-bold text-foreground">{formatToman(order.total_amount)}</td>
                <td className="p-3">
                  {order.shipping_cost === 0 ? (
                    <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400">ارسال رایگان</Badge>
                  ) : (
                    formatToman(order.shipping_cost)
                  )}
                </td>
                <td className="p-3">
                  <select
                    value={order.status}
                    disabled={statusMut.isPending}
                    onChange={(e) => statusMut.mutate({ id: order.id, status: e.target.value })}
                    className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
                  >
                    {ORDER_STATUSES.filter((s) => s.value).map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)} className="gap-1.5 h-7 text-[11px]">
                    <Ic name="eye" className="size-3.5" />
                    جزئیات
                  </Button>
                </td>
              </tr>
            ))}
            {!isLoading && (data?.results?.length ?? 0) === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-grey-3">سفارشی یافت نشد.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={Boolean(selectedOrder)} onOpenChange={(o) => !o && setSelectedOrder(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>جزئیات سفارش {selectedOrder?.order_number}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-border-soft bg-background/50 p-3 space-y-1">
                <div><span className="text-grey-3">گیرنده:</span> {selectedOrder.recipient_name} ({selectedOrder.recipient_phone})</div>
                <div><span className="text-grey-3">آدرس:</span> {selectedOrder.province}، {selectedOrder.city}، {selectedOrder.postal_address}</div>
                {selectedOrder.payment_ref && (
                  <div><span className="text-grey-3">کد پیگیری پرداخت:</span> <span className="font-mono">{selectedOrder.payment_ref}</span></div>
                )}
              </div>

              <div className="space-y-2">
                <div className="font-bold">اقلام سفارش</div>
                {selectedOrder.items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-2 rounded-lg border border-border-soft p-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {it.image_url && <img src={it.image_url} alt={it.product_title} className="size-10 rounded-md object-cover" />}
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{it.product_title}</div>
                        <div className="text-grey-3 text-[11px]">{it.variant_title} × {it.quantity}</div>
                      </div>
                    </div>
                    <div className="font-bold shrink-0">{formatToman(it.line_total)}</div>
                  </div>
                ))}
              </div>

              <div className="border-t border-border-soft pt-3 space-y-1">
                <div className="flex justify-between"><span className="text-grey-3">جمع کالاها:</span><span>{formatToman(selectedOrder.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-grey-3">تخفیف:</span><span>{formatToman(selectedOrder.discount_amount)}</span></div>
                <div className="flex justify-between"><span className="text-grey-3">هزینه ارسال:</span><span>{selectedOrder.shipping_cost === 0 ? 'رایگان' : formatToman(selectedOrder.shipping_cost)}</span></div>
                <div className="flex justify-between text-sm font-black pt-1"><span>مبلغ کل:</span><span className="text-primary">{formatToman(selectedOrder.total_amount)}</span></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
