import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ic } from '@/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import DeleteConfirmDialog from '@/components/shared/DeleteConfirmDialog'
import {
  createAdminBrand,
  createAdminCategory,
  deleteAdminBrand,
  deleteAdminCategory,
  fetchAdminBrands,
  fetchAdminCategories,
  type AdminBrand,
  type AdminCategory,
} from '@/services/mahva-admin-api'

export default function CategoriesPage() {
  const qc = useQueryClient()
  const [catName, setCatName] = useState('')
  const [catParent, setCatParent] = useState('')
  const [brandName, setBrandName] = useState('')
  const [brandCountry, setBrandCountry] = useState('ایران')
  const [deleteCat, setDeleteCat] = useState<AdminCategory | null>(null)
  const [deleteBrand, setDeleteBrand] = useState<AdminBrand | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const { data: categories, isError: catsErr } = useQuery({
    queryKey: ['mahva-admin-cats'],
    queryFn: fetchAdminCategories,
  })
  const { data: brands, isError: brandsErr } = useQuery({
    queryKey: ['mahva-admin-brands'],
    queryFn: fetchAdminBrands,
  })

  const addCat = useMutation({
    mutationFn: () =>
      createAdminCategory({
        name: catName.trim(),
        slug: `cat-${Date.now()}`,
        parent: catParent ? Number(catParent) : null,
        image_url: '/media/mahva/products/serum.webp',
        is_featured: true,
      }),
    onSuccess: () => {
      setErrorMsg(null)
      setCatName('')
      qc.invalidateQueries({ queryKey: ['mahva-admin-cats'] })
    },
    onError: (err: Error) => setErrorMsg(err.message || 'ثبت دسته‌بندی ناموفق بود.'),
  })

  const delCat = useMutation({
    mutationFn: deleteAdminCategory,
    onSuccess: () => {
      setErrorMsg(null)
      setDeleteCat(null)
      qc.invalidateQueries({ queryKey: ['mahva-admin-cats'] })
    },
    onError: (err: Error) => {
      setDeleteCat(null)
      setErrorMsg(err.message || 'حذف دسته‌بندی ناموفق بود.')
    },
  })

  const addBrand = useMutation({
    mutationFn: () =>
      createAdminBrand({
        name: brandName.trim(),
        slug: `brand-${Date.now()}`,
        country: brandCountry.trim(),
        is_featured: true,
      }),
    onSuccess: () => {
      setErrorMsg(null)
      setBrandName('')
      qc.invalidateQueries({ queryKey: ['mahva-admin-brands'] })
    },
    onError: (err: Error) => setErrorMsg(err.message || 'ثبت برند ناموفق بود.'),
  })

  const delBrandMut = useMutation({
    mutationFn: deleteAdminBrand,
    onSuccess: () => {
      setErrorMsg(null)
      setDeleteBrand(null)
      qc.invalidateQueries({ queryKey: ['mahva-admin-brands'] })
    },
    onError: (err: Error) => {
      setDeleteBrand(null)
      setErrorMsg(err.message || 'حذف برند ناموفق بود.')
    },
  })

  return (
    <div className="space-y-6 pt-2">
      <div>
        <h1 className="text-xl font-black text-foreground">دسته‌بندی‌ها و برندهای مهوا</h1>
        <p className="text-xs text-grey-3 mt-0.5">ساختار درختی محصولات آرایشی و مراقبت پوست</p>
      </div>

      {(errorMsg || catsErr || brandsErr) && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <span>{errorMsg || 'خطا در دریافت دسته‌بندی‌ها یا برندها از سرور.'}</span>
          {errorMsg && (
            <button type="button" onClick={() => setErrorMsg(null)} className="px-2 font-bold cursor-pointer">
              ×
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Categories */}
        <div className="rounded-2xl border border-border-soft bg-card/60 p-4 space-y-4">
          <h2 className="text-sm font-bold">دسته‌بندی‌ها ({(categories?.length ?? 0).toLocaleString('fa-IR')})</h2>
          <div className="flex flex-wrap gap-2">
            <Input
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="نام دسته جدید..."
              className="flex-1 min-w-[140px]"
            />
            <select
              value={catParent}
              onChange={(e) => setCatParent(e.target.value)}
              className="h-9 rounded-lg border border-border bg-card px-2 text-xs"
            >
              <option value="">دسته اصلی (والد ندارد)</option>
              {(categories ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <Button size="sm" onClick={() => catName.trim() && addCat.mutate()} disabled={addCat.isPending}>
              افزودن
            </Button>
          </div>
          <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
            {(categories ?? []).map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-lg border border-border-soft px-3 py-2 text-xs">
                <div>
                  <span className="font-semibold text-foreground">{c.name}</span>
                  {c.parent && <span className="text-[11px] text-grey-3 mr-2">(زیرمجموعه)</span>}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{c.products_count.toLocaleString('fa-IR')} کالا</Badge>
                  <button
                    type="button"
                    onClick={() => setDeleteCat(c)}
                    aria-label={`حذف دسته‌بندی ${c.name}`}
                    className="text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    <Ic name="trash" className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Brands */}
        <div className="rounded-2xl border border-border-soft bg-card/60 p-4 space-y-4">
          <h2 className="text-sm font-bold">برندها ({(brands?.length ?? 0).toLocaleString('fa-IR')})</h2>
          <div className="flex flex-wrap gap-2">
            <Input
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="نام برند..."
              className="flex-1 min-w-[130px]"
            />
            <Input
              value={brandCountry}
              onChange={(e) => setBrandCountry(e.target.value)}
              placeholder="کشور"
              className="w-28"
            />
            <Button size="sm" onClick={() => brandName.trim() && addBrand.mutate()} disabled={addBrand.isPending}>
              افزودن
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(brands ?? []).map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-lg border border-border-soft px-3 py-2 text-xs">
                <span className="font-semibold text-foreground">{b.name}</span>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{b.country || 'بین‌المللی'}</Badge>
                  <button
                    type="button"
                    onClick={() => setDeleteBrand(b)}
                    aria-label={`حذف برند ${b.name}`}
                    className="text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    <Ic name="trash" className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteCat)}
        onOpenChange={(o) => !o && setDeleteCat(null)}
        title={`حذف دسته‌بندی «${deleteCat?.name ?? ''}»`}
        description="اگر این دسته‌بندی دارای محصول یا زیرمجموعه باشد، ابتدا باید آن‌ها را منتقل یا حذف کنید."
        isLoading={delCat.isPending}
        onConfirm={() => deleteCat && delCat.mutate(deleteCat.id)}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteBrand)}
        onOpenChange={(o) => !o && setDeleteBrand(null)}
        title={`حذف برند «${deleteBrand?.name ?? ''}»`}
        description="اگر این برند محصول ثبت‌شده داشته باشد قابل حذف نخواهد بود."
        isLoading={delBrandMut.isPending}
        onConfirm={() => deleteBrand && delBrandMut.mutate(deleteBrand.id)}
      />
    </div>
  )
}
