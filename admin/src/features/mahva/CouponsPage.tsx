import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ic } from '@/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import DeleteConfirmDialog from '@/components/shared/DeleteConfirmDialog'
import {
  createAdminCoupon,
  deleteAdminCoupon,
  fetchAdminCoupons,
  fetchStoreSettings,
  formatToman,
  updateAdminCoupon,
  updateStoreSettings,
  type AdminCoupon,
} from '@/services/mahva-admin-api'

export default function CouponsPage() {
  const qc = useQueryClient()
  const [code, setCode] = useState('')
  const [percent, setPercent] = useState('15')
  const [minOrder, setMinOrder] = useState('500000')
  const [deleteTarget, setDeleteTarget] = useState<AdminCoupon | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [threshold, setThreshold] = useState('3000000')
  const [flatCost, setFlatCost] = useState('65000')

  const { data: coupons, isError: couponsErr } = useQuery({
    queryKey: ['mahva-admin-coupons'],
    queryFn: fetchAdminCoupons,
  })
  const { data: settings, isError: settingsErr } = useQuery({
    queryKey: ['mahva-store-settings'],
    queryFn: fetchStoreSettings,
  })

  useEffect(() => {
    if (settings) {
      setThreshold(String(settings.free_shipping_threshold))
      setFlatCost(String(settings.shipping_flat_cost))
    }
  }, [settings])

  const addCoupon = useMutation({
    mutationFn: () =>
      createAdminCoupon({
        code: code.trim().toUpperCase(),
        discount_percent: Number(percent),
        min_order_amount: Number(minOrder),
        is_active: true,
      }),
    onSuccess: () => {
      setErrorMsg(null)
      setCode('')
      qc.invalidateQueries({ queryKey: ['mahva-admin-coupons'] })
    },
    onError: (err: Error) => setErrorMsg(err.message || 'ثبت کد تخفیف ناموفق بود.'),
  })

  const toggleCoupon = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) => updateAdminCoupon(id, { is_active }),
    onSuccess: () => {
      setErrorMsg(null)
      qc.invalidateQueries({ queryKey: ['mahva-admin-coupons'] })
    },
    onError: (err: Error) => setErrorMsg(err.message || 'تغییر وضعیت کد تخفیف ناموفق بود.'),
  })

  const delCoupon = useMutation({
    mutationFn: deleteAdminCoupon,
    onSuccess: () => {
      setErrorMsg(null)
      setDeleteTarget(null)
      qc.invalidateQueries({ queryKey: ['mahva-admin-coupons'] })
    },
    onError: (err: Error) => {
      setDeleteTarget(null)
      setErrorMsg(err.message || 'حذف کد تخفیف ناموفق بود.')
    },
  })

  const saveShipping = useMutation({
    mutationFn: () =>
      updateStoreSettings({
        free_shipping_threshold: Number(threshold),
        shipping_flat_cost: Number(flatCost),
      }),
    onSuccess: () => {
      setErrorMsg(null)
      qc.invalidateQueries({ queryKey: ['mahva-store-settings'] })
    },
    onError: (err: Error) => setErrorMsg(err.message || 'ذخیره تنظیمات ارسال ناموفق بود.'),
  })

  return (
    <div className="space-y-6 pt-2">
      <div>
        <h1 className="text-xl font-black text-foreground">کدهای تخفیف و تنظیمات ارسال</h1>
        <p className="text-xs text-grey-3 mt-0.5">مدیریت کدهای تخفیف کمپین‌ها و سقف ارسال رایگان فروشگاه</p>
      </div>

      {(errorMsg || couponsErr || settingsErr) && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <span>{errorMsg || 'خطا در ارتباط با سرور کدهای تخفیف و تنظیمات ارسال.'}</span>
          {errorMsg && (
            <button type="button" onClick={() => setErrorMsg(null)} className="px-2 font-bold cursor-pointer">
              ×
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border-soft bg-card/60 p-4 space-y-4">
          <h2 className="text-sm font-bold">کدهای تخفیف</h2>
          <div className="flex flex-wrap gap-2">
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="کد (مثلا MAHVA15)" className="flex-1 min-w-[130px]" dir="ltr" />
            <Input type="number" min={1} max={100} value={percent} onChange={(e) => setPercent(e.target.value)} placeholder="درصد" className="w-20" dir="ltr" />
            <Input type="number" min={0} value={minOrder} onChange={(e) => setMinOrder(e.target.value)} placeholder="حداقل خرید" className="w-32" dir="ltr" />
            <Button size="sm" onClick={() => code.trim() && addCoupon.mutate()} disabled={addCoupon.isPending}>ثبت کد</Button>
          </div>

          <div className="space-y-2">
            {(coupons ?? []).map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border border-border-soft px-3 py-2.5 text-xs">
                <div>
                  <span className="font-mono font-bold text-primary" dir="ltr">{c.code}</span>
                  <span className="mr-2 text-grey-2">{c.discount_percent.toLocaleString('fa-IR')}٪ تخفیف · حداقل {formatToman(c.min_order_amount)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => toggleCoupon.mutate({ id: c.id, is_active: !c.is_active })} className="cursor-pointer">
                    <Badge variant="outline" className={c.is_active ? 'text-emerald-400 border-emerald-500/30' : 'text-grey-3'}>
                      {c.is_active ? 'فعال' : 'غیرفعال'}
                    </Badge>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(c)}
                    aria-label={`حذف کد تخفیف ${c.code}`}
                    className="text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    <Ic name="trash" className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border-soft bg-card/60 p-4 space-y-4">
          <h2 className="text-sm font-bold">تنظیمات هزینه ارسال</h2>
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-grey-2">سقف ارسال رایگان (تومان)</label>
              <Input type="number" min={0} value={threshold} onChange={(e) => setThreshold(e.target.value)} dir="ltr" />
              <p className="text-[11px] text-grey-3">پیش‌فرض مهوا: ۳,۰۰۰,۰۰۰ تومان</p>
            </div>
            <div className="space-y-1">
              <label className="text-grey-2">هزینه ارسال ثابت زیر سقف (تومان)</label>
              <Input type="number" min={0} value={flatCost} onChange={(e) => setFlatCost(e.target.value)} dir="ltr" />
            </div>
            <Button onClick={() => saveShipping.mutate()} disabled={saveShipping.isPending}>
              {saveShipping.isPending ? 'در حال ذخیره...' : 'ذخیره تنظیمات ارسال'}
            </Button>
            {saveShipping.isSuccess && <p className="text-emerald-400 text-xs">تنظیمات ارسال ذخیره شد.</p>}
          </div>
        </div>
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`حذف کد تخفیف «${deleteTarget?.code ?? ''}»`}
        description="آیا از حذف این کد تخفیف اطمینان دارید؟"
        isLoading={delCoupon.isPending}
        onConfirm={() => deleteTarget && delCoupon.mutate(deleteTarget.id)}
      />
    </div>
  )
}
