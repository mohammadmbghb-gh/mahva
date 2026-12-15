import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getUsers, deleteUser } from '@/services/users-api'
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
import UserModal from './UserModal'
import { usePanelRouting } from '@/hooks/use-panel-routing'
import type { User } from '@/types'

export default function UsersPage() {
  const queryClient = useQueryClient()
  const { openPanel, openModal, closeModal, activeModal } = usePanelRouting()

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['users', { page, search }],
    queryFn: () => getUsers({ page, pageSize: 10, search }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setDeleteTarget(null)
    },
  })

  const isUserModalOpen = activeModal?.type === 'user'

  const roleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'مدیر کل'
      case 'manager': return 'مدیر بخش'
      case 'editor': return 'ویرایشگر'
      case 'viewer': return 'مشاهده‌کننده'
      default: return role
    }
  }

  const statusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20">فعال</Badge>
      case 'pending':
        return <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/20">در انتظار</Badge>
      default:
        return <Badge className="bg-rose-500/15 text-rose-400 border-rose-500/20">غیرفعال</Badge>
    }
  }

  return (
    <div className="space-y-5 pt-2">
      {/* هدر صفحه */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">مدیریت کاربران</h1>
          <p className="mt-0.5 text-xs text-grey-3">
            مشاهده، جستجو، ایجاد و مدیریت دسترسی‌های کاربران سیستم
          </p>
        </div>
        <Button onClick={() => openModal('user', 'new')} className="gap-2">
          <Ic name="plus" className="size-4" />
          افزودن کاربر جدید
        </Button>
      </div>

      {/* نوار جستجو و ابزارها */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border-soft bg-card/40 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Ic name="search" className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-grey-3" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="جستجوی نام یا ایمیل..."
            className="ps-9 text-xs"
          />
        </div>
        <div className="text-xs text-grey-3">
          مجموع: <span className="font-bold text-foreground">{data?.total || 0}</span> کاربر
        </div>
      </div>

      {/* جدول کاربران */}
      <div className="overflow-hidden rounded-2xl border border-border-soft bg-card/40">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12 text-center">#</TableHead>
              <TableHead>نام کاربر</TableHead>
              <TableHead>ایمیل</TableHead>
              <TableHead>شماره تماس</TableHead>
              <TableHead>نقش</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>تاریخ عضویت</TableHead>
              <TableHead className="w-24 text-center">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRowsSkeleton cols={8} rows={5} />
            ) : !data?.items || data.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-xs text-grey-3">
                  کاربری با این مشخصات یافت نشد.
                </TableCell>
              </TableRow>
            ) : (
              data.items.map((user, idx) => (
                <TableRow
                  key={user.id}
                  className="cursor-pointer transition-colors hover:bg-white/4"
                  onClick={() => openPanel('user', user.id)}
                >
                  <TableCell className="text-center text-xs text-grey-4 font-mono">
                    {(page - 1) * 10 + idx + 1}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-7 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                        {user.name.charAt(0)}
                      </div>
                      <span className="font-semibold text-foreground text-xs">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell dir="ltr" className="text-start text-xs text-grey-3 font-mono">
                    {user.email}
                  </TableCell>
                  <TableCell dir="ltr" className="text-start text-xs text-grey-3">
                    {user.phone || '-'}
                  </TableCell>
                  <TableCell className="text-xs text-grey-2">
                    {roleLabel(user.role)}
                  </TableCell>
                  <TableCell>{statusBadge(user.status)}</TableCell>
                  <TableCell className="text-xs text-grey-3">{user.createdAt}</TableCell>
                  <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-grey-3 hover:text-foreground"
                        title="مشاهده جزئیات در پنل"
                        onClick={() => openPanel('user', user.id)}
                      >
                        <Ic name="eye" className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-grey-3 hover:text-foreground"
                        title="ویرایش در مودال"
                        onClick={() => openModal('user', user.id)}
                      >
                        <Ic name="pencil" className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-rose-400/80 hover:bg-rose-500/10 hover:text-rose-400"
                        title="حذف"
                        onClick={() => setDeleteTarget(user)}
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

        {/* صفحه‌بندی */}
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

      {/* مودال ایجاد / ویرایش کاربر */}
      <UserModal
        open={isUserModalOpen}
        userId={activeModal?.id}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeModal()
        }}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['users'] })
        }}
      />

      {/* دیالوگ تأیید حذف */}
      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`آیا از حذف "${deleteTarget?.name}" اطمینان دارید؟`}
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
