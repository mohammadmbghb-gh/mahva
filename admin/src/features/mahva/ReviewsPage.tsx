import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ic } from '@/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import DeleteConfirmDialog from '@/components/shared/DeleteConfirmDialog'
import {
  deleteAdminReview,
  fetchAdminReviews,
  updateAdminReview,
  type AdminReview,
} from '@/services/mahva-admin-api'

export default function ReviewsPage() {
  const qc = useQueryClient()
  const [deleteTarget, setDeleteTarget] = useState<AdminReview | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['mahva-admin-reviews'],
    queryFn: fetchAdminReviews,
  })

  const toggleMut = useMutation({
    mutationFn: ({ id, is_approved }: { id: number; is_approved: boolean }) => updateAdminReview(id, is_approved),
    onSuccess: () => {
      setErrorMsg(null)
      qc.invalidateQueries({ queryKey: ['mahva-admin-reviews'] })
    },
    onError: (err: Error) => setErrorMsg(err.message || 'تغییر وضعیت دیدگاه ناموفق بود.'),
  })

  const delMut = useMutation({
    mutationFn: deleteAdminReview,
    onSuccess: () => {
      setErrorMsg(null)
      setDeleteTarget(null)
      qc.invalidateQueries({ queryKey: ['mahva-admin-reviews'] })
    },
    onError: (err: Error) => {
      setDeleteTarget(null)
      setErrorMsg(err.message || 'حذف دیدگاه ناموفق بود.')
    },
  })

  return (
    <div className="space-y-5 pt-2">
      <div>
        <h1 className="text-xl font-black text-foreground">نظرات و دیدگاه‌های مشتریان</h1>
        <p className="text-xs text-grey-3 mt-0.5">تایید، مخفی‌سازی یا حذف نظرات ثبت‌شده در صفحه محصولات</p>
      </div>

      {(errorMsg || isError) && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <span>{errorMsg || (error as Error)?.message || 'خطا در دریافت نظرات از سرور.'}</span>
          {errorMsg && (
            <button type="button" onClick={() => setErrorMsg(null)} className="px-2 font-bold cursor-pointer">
              ×
            </button>
          )}
        </div>
      )}

      <div className="space-y-3">
        {(data?.results ?? []).map((r) => (
          <div key={r.id} className="rounded-2xl border border-border-soft bg-card/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-foreground">{r.product_title}</span>
                <Badge variant="outline">{r.rating.toLocaleString('fa-IR')} ★</Badge>
                {r.skin_type && <Badge variant="secondary">{r.skin_type}</Badge>}
              </div>
              <p className="text-grey-2">{r.comment}</p>
              <div className="text-[11px] text-grey-3">توسط {r.user_name || r.user_phone}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleMut.mutate({ id: r.id, is_approved: !r.is_approved })}
                className={r.is_approved ? 'text-emerald-400 border-emerald-500/30' : 'text-amber-400 border-amber-500/30'}
              >
                {r.is_approved ? 'تاییدشده' : 'در انتظار تایید'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteTarget(r)}
                aria-label="حذف دیدگاه"
                className="text-red-400"
              >
                <Ic name="trash" className="size-3.5" />
              </Button>
            </div>
          </div>
        ))}
        {!isLoading && (data?.results?.length ?? 0) === 0 && (
          <div className="rounded-2xl border border-border-soft bg-card/60 p-8 text-center text-xs text-grey-3">
            هنوز نظری ثبت نشده است.
          </div>
        )}
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="حذف دیدگاه مشتری"
        description={`آیا از حذف نظر «${deleteTarget?.user_name || deleteTarget?.user_phone || ''}» اطمینان دارید؟`}
        isLoading={delMut.isPending}
        onConfirm={() => deleteTarget && delMut.mutate(deleteTarget.id)}
      />
    </div>
  )
}
