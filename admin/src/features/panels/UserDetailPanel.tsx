import { useQuery } from '@tanstack/react-query'
import { getUser } from '@/services/users-api'
import PanelHeader from '@/components/shared/PanelHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Ic } from '@/icons'
import { usePanelRouting } from '@/hooks/use-panel-routing'

interface UserDetailPanelProps {
  id?: string
  onClose: () => void
}

export default function UserDetailPanel({ id, onClose }: UserDetailPanelProps) {
  const { openModal } = usePanelRouting()
  const { data: user, isLoading, error } = useQuery({
    queryKey: ['user', id],
    queryFn: () => getUser(id || '1'),
    enabled: Boolean(id),
  })

  if (isLoading) {
    return (
      <div className="flex h-full flex-col p-5 space-y-4">
        <PanelHeader title="جزئیات کاربر" onClose={onClose} />
        <div className="flex items-center gap-3 pt-4">
          <Skeleton className="size-16 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="flex h-full flex-col p-5">
        <PanelHeader title="خطا" onClose={onClose} />
        <div className="flex flex-1 items-center justify-center text-sm text-grey-3">
          کاربر مورد نظر یافت نشد.
        </div>
      </div>
    )
  }

  const roleLabel = {
    admin: 'مدیر کل',
    manager: 'مدیر بخش',
    editor: 'ویرایشگر',
    viewer: 'مشاهده‌کننده',
  }[user.role] ?? user.role

  const statusBadge = {
    active: <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/25">فعال</Badge>,
    inactive: <Badge className="bg-rose-500/15 text-rose-400 border-rose-500/25">غیرفعال</Badge>,
    pending: <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/25">در انتظار تایید</Badge>,
  }[user.status]

  return (
    <div className="flex h-full flex-col overflow-y-auto p-5">
      <PanelHeader title="جزئیات کاربر" onClose={onClose} />

      {/* آواتار و نام کاربر */}
      <div className="mt-5 flex items-center gap-4 rounded-xl border border-border-soft bg-card/60 p-4">
        <div className="flex size-14 items-center justify-center rounded-full bg-primary/20 text-xl font-bold text-primary">
          {user.name.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-bold text-foreground">{user.name}</h3>
            {statusBadge}
          </div>
          <p dir="ltr" className="truncate text-xs text-grey-3 text-start mt-0.5">{user.email}</p>
          <p className="text-[11px] text-grey-4 mt-1">نقش: {roleLabel}</p>
        </div>
      </div>

      {/* اطلاعات تکمیلی */}
      <div className="mt-5 space-y-3 rounded-xl border border-border-soft bg-card/40 p-4 text-xs">
        <div className="flex items-center justify-between py-1 border-b border-border-soft">
          <span className="text-grey-3">شماره تماس</span>
          <span dir="ltr" className="font-medium text-foreground">{user.phone || 'ثبت‌نشده'}</span>
        </div>
        <div className="flex items-center justify-between py-1 border-b border-border-soft">
          <span className="text-grey-3">تاریخ عضویت</span>
          <span className="font-medium text-foreground">{user.createdAt}</span>
        </div>
        <div className="flex items-center justify-between py-1">
          <span className="text-grey-3">آخرین فعالیت</span>
          <span className="font-medium text-foreground">{user.lastActive || 'مشخص نیست'}</span>
        </div>
      </div>

      {/* بیوگرافی یا توضیحات */}
      {user.bio && (
        <div className="mt-4 rounded-xl border border-border-soft bg-card/40 p-4">
          <span className="text-xs font-semibold text-grey-3 block mb-1">درباره کاربر</span>
          <p className="text-xs text-grey-2 leading-relaxed">{user.bio}</p>
        </div>
      )}

      {/* اکشن‌های سریع */}
      <div className="mt-auto pt-6 flex items-center gap-2">
        <Button
          className="flex-1 gap-2"
          onClick={() => {
            onClose()
            openModal('user', user.id)
          }}
        >
          <Ic name="pencil" className="size-4" />
          ویرایش اطلاعات
        </Button>
        <Button variant="outline" onClick={onClose}>
          بستن
        </Button>
      </div>
    </div>
  )
}
