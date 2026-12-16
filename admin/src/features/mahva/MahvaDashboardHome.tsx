import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Ic } from '@/icons'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { fetchDashboardStats, fetchStoreSettings, formatToman } from '@/services/mahva-admin-api'

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  pending_payment: { label: 'در انتظار پرداخت', className: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  paid: { label: 'پرداخت‌شده', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  processing: { label: 'در حال آماده‌سازی', className: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  shipped: { label: 'ارسال‌شده', className: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30' },
  delivered: { label: 'تحویل داده‌شده', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  cancelled: { label: 'لغوشده', className: 'bg-red-500/15 text-red-400 border-red-500/30' },
}

export default function MahvaDashboardHome() {
  const navigate = useNavigate()
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['mahva-admin-dashboard'],
    queryFn: fetchDashboardStats,
  })
  const { data: settings } = useQuery({
    queryKey: ['mahva-store-settings'],
    queryFn: fetchStoreSettings,
  })

  const kpis = data?.kpis

  const cards = [
    {
      title: 'درآمد کل تاییدشده',
      value: kpis ? formatToman(kpis.total_revenue) : '...',
      desc: 'مجموع سفارش‌های پرداخت‌شده',
      icon: 'sparkles' as const,
    },
    {
      title: 'کل سفارش‌ها',
      value: kpis ? kpis.orders_count.toLocaleString('fa-IR') : '...',
      desc: `${kpis?.pending_orders_count ?? 0} سفارش فعال / نیازمند پیگیری`,
      icon: 'file' as const,
    },
    {
      title: 'محصولات کاتالوگ',
      value: kpis ? kpis.products_count.toLocaleString('fa-IR') : '...',
      desc: `${kpis?.low_stock_count ?? 0} تنوع با موجودی کم (≤۵)`,
      icon: 'grid' as const,
    },
    {
      title: 'مشتریان و کاربران',
      value: kpis ? kpis.users_count.toLocaleString('fa-IR') : '...',
      desc: 'کاربران ثبت‌نام‌شده در مهوا',
      icon: 'users' as const,
    },
  ]

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground">داشبورد مدیریت مهوا</h1>
          <p className="mt-1 text-xs text-grey-3">
            نمای کلی فروش، سفارش‌ها، موجودی کالاها و وضعیت فروشگاه لوازم آرایشی و مراقبت پوست مهوا
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-1.5">
            <Ic name="refresh" className="size-3.5" />
            بروزرسانی
          </Button>
          <Button onClick={() => navigate('/products')} className="gap-1.5">
            <Ic name="plus" className="size-4" />
            مدیریت محصولات
          </Button>
        </div>
      </div>

      {isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-400">
          <span>
            {(error as Error)?.message || 'ارتباط با بک‌اند جنگو برقرار نشد. مطمئن شوید سرور Django روی پورت 8000 در حال اجراست.'}
          </span>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="h-7 text-[11px] border-red-500/30 text-red-300">
            تلاش مجدد
          </Button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.title} className="rounded-2xl border border-border-soft bg-card/70 p-4 space-y-2">
            <div className="flex items-center justify-between text-grey-3">
              <span className="text-xs font-medium">{c.title}</span>
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Ic name={c.icon} className="size-4" />
              </span>
            </div>
            <div className="text-xl font-black text-foreground">
              {isLoading ? '...' : c.value}
            </div>
            <p className="text-[11px] text-grey-3">{c.desc}</p>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recent Orders */}
        <div className="lg:col-span-2 rounded-2xl border border-border-soft bg-card/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">آخرین سفارش‌های مشتریان</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/orders')} className="text-xs text-primary">
              مشاهده همه
            </Button>
          </div>
          <div className="space-y-2">
            {(data?.recent_orders ?? []).map((order) => {
              const st = STATUS_BADGE[order.status] ?? { label: order.status_display, className: '' }
              return (
                <div
                  key={order.id}
                  onClick={() => navigate('/orders')}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-soft bg-background/40 px-3 py-2.5 text-xs hover:border-primary/40 cursor-pointer transition"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-foreground">
                      {order.order_number} · {order.recipient_name}
                    </div>
                    <div className="text-[11px] text-grey-3">
                      {order.city} · {order.items.length} قلم کالا
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-foreground">{formatToman(order.total_amount)}</span>
                    <Badge variant="outline" className={st.className}>{st.label}</Badge>
                  </div>
                </div>
              )
            })}
            {!isLoading && (data?.recent_orders?.length ?? 0) === 0 && (
              <p className="py-6 text-center text-xs text-grey-3">هنوز سفارشی ثبت نشده است.</p>
            )}
          </div>
        </div>

        {/* Top Products & Shipping Rule */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-border-soft bg-card/60 p-4 space-y-3">
            <h2 className="text-sm font-bold text-foreground">پرفروش‌ترین محصولات</h2>
            <div className="space-y-2">
              {(data?.top_products ?? []).map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between gap-2 text-xs border-b border-border-soft/60 pb-2 last:border-0 last:pb-0">
                  <span className="truncate text-grey-1">
                    {idx + 1}. {p.title}
                  </span>
                  <Badge variant="secondary" className="shrink-0">
                    {p.sales_count.toLocaleString('fa-IR')} فروش
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-primary/25 bg-primary/10 p-4 space-y-1.5 text-xs">
            <div className="font-bold text-primary">سیاست ارسال و پرداخت فعال</div>
            <p className="text-grey-2">
              ارسال رایگان برای سفارش‌های بالای {formatToman(settings?.free_shipping_threshold ?? 3_000_000)} فعال است.
            </p>
            <p className="text-grey-3 text-[11px]">
              هزینه ارسال زیر سقف: {formatToman(settings?.shipping_flat_cost ?? 65_000)}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
