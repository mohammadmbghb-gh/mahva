import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ic } from '@/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  createAdminCoupon,
  deleteAdminCoupon,
  fetchAdminCoupons,
  fetchStoreSettings,
  formatToman,
  updateAdminCoupon,
  updateStoreSettings,
} from '@/services/mahva-admin-api'

export default function CouponsPage() {
  const qc = useQueryClient()
  const [code, setCode] = useState('')
  const [percent, setPercent] = useState('15')
  const [minOrder, setMinOrder] = useState('500000')

  const [threshold, setThreshold] = useState('3000000')
  const [flatCost, setFlatCost] = useState('65000')

  const { data: coupons } = useQuery({ queryKey: ['mahva-admin-coupons'], queryFn: fetchAdminCoupons })
  const { data: settings } = useQuery({ queryKey: ['mahva-store-settings'], queryFn: fetchStoreSettings })

  useEffect(() => {
    if (settings) {
      setThreshold(String(settings.free_shipping_threshold))
      setFlatCost(String(settings.shipping_flat_cost))
    }
  }, [settings])

  const addCoupon = useMutation({
    mutationFn: () =>
      createAdminCoupon({
        code,
        discount_percent: Number(percent),
        min_order_amount: Number(minOrder),
        is_active: true,
      }),
    onSuccess: () => {
      setCode('')
      qc.invalidateQueries({ queryKey: ['mahva-admin-coupons'] })
    },
  })

  const toggleCoupon = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) => updateAdminCoupon(id, { is_active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mahva-admin-coupons'] }),
  })

  const delCoupon = useMutation({
    mutationFn: deleteAdminCoupon,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mahva-admin-coupons'] }),
  })

  const saveShipping = useMutation({
    mutationFn: () =>
      updateStoreSettings({
        free_shipping_threshold: Number(threshold),
        shipping_flat_cost: Number(flatCost),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mahva-store-settings'] }),
  })

  return (
    <div className="space-y-6 pt-2">
      <div>
        <h1 className="text-xl font-black text-foreground">کدهای تخفیف و تنظیمات ارسال</h1>
        <p className="text-xs text-grey-3 mt-0.5">مدیریت کدهای تخفیف کمپین‌ها و سقف ارسال رایگان فروشگاه</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border-soft bg-card/60 p-4 space-y-4">
          <h2 className="text-sm font-bold">کدهای تخفیف</h2>
          <div className="flex flex-wrap gap-2">
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="کد (مثلا MAHVA15)" className="flex-1 min-w-[130px]" dir="ltr" />
            <Input type="number" value={percent} onChange={(e) => setPercent(e.target.value)} placeholder="درصد" className="w-20" dir="ltr" />
            <Input type="number" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} placeholder="حداقل خرید" className="w-32" dir="ltr" />
            <Button size="sm" onClick={() => code.trim() && addCoupon.mutate()} disabled={addCoupon.isPending}>ثبت کد</Button>
          </div>

          <div className="space-y-2">
            {(coupons ?? []).map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border border-border-soft px-3 py-2.5 text-xs">
                <div>
                  <span className="font-mono font-bold text-primary" dir="ltr">{c.code}</span>
                  <span className="mr-2 text-grey-2">{c.discount_percent}٪ تخفیف · حداقل {formatToman(c.min_order_amount)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleCoupon.mutate({ id: c.id, is_active: !c.is_active })} className="cursor-pointer">
                    <Badge variant="outline" className={c.is_active ? 'text-emerald-400 border-emerald-500/30' : 'text-grey-3'}>
                      {c.is_active ? 'فعال' : 'غیرفعال'}
                    </Badge>
                  </button>
                  <button onClick={() => delCoupon.mutate(c.id)} className="text-red-400">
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
              <Input type="number" value={threshold} onChange={(e) => setThreshold(e.target.value)} dir="ltr" />
              <p className="text-[11px] text-grey-3">پیش‌فرض مهوا: ۳,۰۰۰,۰۰۰ تومان</p>
            </div>
            <div className="space-y-1">
              <label className="text-grey-2">هزینه ارسال ثابت زیر سقف (تومان)</label>
              <Input type="number" value={flatCost} onChange={(e) => setFlatCost(e.target.value)} dir="ltr" />
            </div>
            <Button onClick={() => saveShipping.mutate()} disabled={saveShipping.isPending}>
              {saveShipping.isPending ? 'در حال ذخیره...' : 'ذخیره تنظیمات ارسال'}
            </Button>
            {saveShipping.isSuccess && <p className="text-emerald-400 text-xs">تنظیمات ارسال ذخیره شد.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
