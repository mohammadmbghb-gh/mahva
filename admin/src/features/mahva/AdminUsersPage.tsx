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
  createAdminUser,
  deleteAdminUser,
  fetchAdminUsers,
  formatToman,
  updateAdminUser,
} from '@/services/mahva-admin-api'

const SKIN_OPTIONS = [
  { value: 'unknown', label: 'نامشخص' },
  { value: 'oily', label: 'پوست چرب' },
  { value: 'dry', label: 'پوست خشک' },
  { value: 'combination', label: 'پوست مختلط' },
  { value: 'normal', label: 'پوست نرمال' },
  { value: 'sensitive', label: 'پوست حساس' },
]

export default function AdminUsersPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [skinType, setSkinType] = useState('unknown')
  const [password, setPassword] = useState('')
  const [isStaff, setIsStaff] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['mahva-admin-users', search],
    queryFn: () => fetchAdminUsers(search),
  })

  const createMut = useMutation({
    mutationFn: () =>
      createAdminUser({
        phone,
        full_name: fullName,
        email: email || null,
        skin_type: skinType,
        password: password || undefined,
        is_staff: isStaff,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mahva-admin-users'] })
      setOpen(false)
      setPhone('')
      setFullName('')
      setEmail('')
      setPassword('')
    },
  })

  const toggleActive = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) => updateAdminUser(id, { is_active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mahva-admin-users'] }),
  })

  const delMut = useMutation({
    mutationFn: deleteAdminUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mahva-admin-users'] }),
  })

  return (
    <div className="space-y-5 pt-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-foreground">کاربران و مشتریان مهوا</h1>
          <p className="text-xs text-grey-3 mt-0.5">مشاهده شماره موبایل، نوع پوست ثبت‌شده، تعداد سفارش‌ها و مجموع خرید</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-1.5">
          <Ic name="plus" className="size-4" />
          کاربر جدید
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Ic name="search" className="size-4 text-grey-3 absolute right-3 top-1/2 -translate-y-1/2" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجو نام، موبایل یا ایمیل..." className="pr-9" />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border-soft bg-card/60">
        <table className="w-full text-right text-xs">
          <thead className="border-b border-border-soft text-grey-3">
            <tr>
              <th className="p-3">نام / موبایل</th>
              <th className="p-3">نوع پوست</th>
              <th className="p-3">تعداد خرید</th>
              <th className="p-3">مجموع خرید</th>
              <th className="p-3">نقش</th>
              <th className="p-3">وضعیت</th>
              <th className="p-3">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-soft/60">
            {(data?.results ?? []).map((u) => (
              <tr key={u.id} className="hover:bg-white/[0.02]">
                <td className="p-3">
                  <div className="font-semibold text-foreground">{u.full_name || 'کاربر مهوا'}</div>
                  <div className="text-[11px] text-grey-3 font-mono" dir="ltr">{u.phone}</div>
                </td>
                <td className="p-3">
                  <Badge variant="outline">{u.skin_type_display}</Badge>
                </td>
                <td className="p-3">{u.orders_count.toLocaleString('fa-IR')}</td>
                <td className="p-3 font-bold">{formatToman(u.total_spent)}</td>
                <td className="p-3">
                  {u.is_staff ? <Badge className="bg-primary/20 text-primary">مدیر</Badge> : <Badge variant="secondary">مشتری</Badge>}
                </td>
                <td className="p-3">
                  <button
                    onClick={() => toggleActive.mutate({ id: u.id, is_active: !u.is_active })}
                    className="cursor-pointer"
                  >
                    <Badge variant="outline" className={u.is_active ? 'text-emerald-400 border-emerald-500/30' : 'text-red-400 border-red-500/30'}>
                      {u.is_active ? 'فعال' : 'غیرفعال'}
                    </Badge>
                  </button>
                </td>
                <td className="p-3">
                  {!u.is_superuser && (
                    <Button variant="outline" size="sm" onClick={() => delMut.mutate(u.id)} className="h-7 px-2 text-red-400">
                      <Ic name="trash" className="size-3.5" />
                    </Button>
                  )}
                </td>
              </tr>
            ))}
            {!isLoading && (data?.results?.length ?? 0) === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-grey-3">کاربری یافت نشد.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>ایجاد کاربر جدید</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              createMut.mutate()
            }}
            className="space-y-3 text-xs"
          >
            <div className="space-y-1">
              <label className="text-grey-2">شماره موبایل</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0912..." required dir="ltr" />
            </div>
            <div className="space-y-1">
              <label className="text-grey-2">نام و نام خانوادگی</label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <label className="text-grey-2">نوع پوست</label>
              <select value={skinType} onChange={(e) => setSkinType(e.target.value)} className="w-full h-9 rounded-lg border border-border bg-card px-2">
                {SKIN_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-grey-2">ایمیل (اختیاری)</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
            </div>
            <div className="space-y-1">
              <label className="text-grey-2">رمز عبور (اختیاری)</label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isStaff} onChange={(e) => setIsStaff(e.target.checked)} />
              <span>دسترسی مدیر (Staff)</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>انصراف</Button>
              <Button type="submit" disabled={createMut.isPending}>ثبت کاربر</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
