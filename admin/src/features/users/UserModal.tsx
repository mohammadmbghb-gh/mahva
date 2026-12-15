import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createUser, updateUser, getUser } from '@/services/users-api'
import type { User, UserRole, UserStatus } from '@/types'

interface UserModalProps {
  open: boolean
  userId?: string | null
  onOpenChange: (open: boolean) => void
  onSuccess?: (user: User) => void
}

export default function UserModal({
  open,
  userId,
  onOpenChange,
  onSuccess,
}: UserModalProps) {
  const isEditing = Boolean(userId && userId !== 'new')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<UserRole>('editor')
  const [status, setStatus] = useState<UserStatus>('active')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setError(null)
      if (isEditing && userId) {
        setLoading(true)
        getUser(userId)
          .then((u) => {
            setName(u.name)
            setEmail(u.email)
            setPhone(u.phone || '')
            setRole(u.role)
            setStatus(u.status)
            setBio(u.bio || '')
          })
          .catch(() => setError('دریافت اطلاعات کاربر با خطا مواجه شد.'))
          .finally(() => setLoading(false))
      } else {
        // Reset form for create
        setName('')
        setEmail('')
        setPhone('')
        setRole('editor')
        setStatus('active')
        setBio('')
      }
    }
  }, [open, isEditing, userId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('نام و نام خانوادگی الزامی است.')
      return
    }
    if (!email.trim()) {
      setError('ایمیل الزامی است.')
      return
    }

    try {
      setSubmitting(true)
      setError(null)

      let result: User
      if (isEditing && userId) {
        result = await updateUser(userId, { name, email, phone, role, status, bio })
      } else {
        result = await createUser({ name, email, phone, role, status, bio })
      }

      onSuccess?.(result)
      onOpenChange(false)
    } catch (err: any) {
      setError(err?.message || 'عملیات با خطا مواجه شد.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="text-start">
          <DialogTitle className="text-lg font-bold text-foreground">
            {isEditing ? 'ویرایش اطلاعات کاربر' : 'افزودن کاربر جدید'}
          </DialogTitle>
          <DialogDescription className="text-xs text-grey-3">
            {isEditing
              ? 'اطلاعات مورد نظر را تغییر داده و دکمه ذخیره را بزنید.'
              : 'مشخصات کاربر جدید را تکمیل نمایید.'}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-8 text-center text-sm text-grey-3">در حال بارگذاری اطلاعات...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            {error && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-400">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-grey-2">نام و نام خانوادگی *</label>
              <Input
                placeholder="مثلاً: علی رضایی"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">ایمیل *</label>
                <Input
                  dir="ltr"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">شماره تماس</label>
                <Input
                  dir="ltr"
                  placeholder="0912..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">نقش کاربری</label>
                <Select value={role} onValueChange={(val: UserRole) => setRole(val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب نقش" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">مدیر کل</SelectItem>
                    <SelectItem value="manager">مدیر بخش</SelectItem>
                    <SelectItem value="editor">ویرایشگر</SelectItem>
                    <SelectItem value="viewer">مشاهده‌کننده</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">وضعیت حساب</label>
                <Select value={status} onValueChange={(val: UserStatus) => setStatus(val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب وضعیت" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">فعال</SelectItem>
                    <SelectItem value="pending">در انتظار تایید</SelectItem>
                    <SelectItem value="inactive">غیرفعال</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-grey-2">توضیحات یا یادداشت</label>
              <Textarea
                placeholder="توضیحات اختیاری درباره این کاربر..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
              />
            </div>

            <DialogFooter className="mt-6 gap-2 sm:justify-start">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'در حال ثبت...' : isEditing ? 'ذخیره تغییرات' : 'ایجاد کاربر'}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => onOpenChange(false)}
              >
                انصراف
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
