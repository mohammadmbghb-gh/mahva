import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ic } from '@/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  createAdminBrand,
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminBrands,
  fetchAdminCategories,
} from '@/services/mahva-admin-api'

export default function CategoriesPage() {
  const qc = useQueryClient()
  const [catName, setCatName] = useState('')
  const [catParent, setCatParent] = useState('')
  const [brandName, setBrandName] = useState('')
  const [brandCountry, setBrandCountry] = useState('ایران')

  const { data: categories } = useQuery({ queryKey: ['mahva-admin-cats'], queryFn: fetchAdminCategories })
  const { data: brands } = useQuery({ queryKey: ['mahva-admin-brands'], queryFn: fetchAdminBrands })

  const addCat = useMutation({
    mutationFn: () =>
      createAdminCategory({
        name: catName,
        slug: `cat-${Date.now()}`,
        parent: catParent ? Number(catParent) : null,
        image_url: '/media/mahva/products/serum.webp',
        is_featured: true,
      }),
    onSuccess: () => {
      setCatName('')
      qc.invalidateQueries({ queryKey: ['mahva-admin-cats'] })
    },
  })

  const delCat = useMutation({
    mutationFn: deleteAdminCategory,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mahva-admin-cats'] }),
  })

  const addBrand = useMutation({
    mutationFn: () =>
      createAdminBrand({
        name: brandName,
        slug: `brand-${Date.now()}`,
        country: brandCountry,
        is_featured: true,
      }),
    onSuccess: () => {
      setBrandName('')
      qc.invalidateQueries({ queryKey: ['mahva-admin-brands'] })
    },
  })

  return (
    <div className="space-y-6 pt-2">
      <div>
        <h1 className="text-xl font-black text-foreground">دسته‌بندی‌ها و برندهای مهوا</h1>
        <p className="text-xs text-grey-3 mt-0.5">ساختار درختی محصولات آرایشی و مراقبت پوست (الهام‌گرفته از خانومی)</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Categories */}
        <div className="rounded-2xl border border-border-soft bg-card/60 p-4 space-y-4">
          <h2 className="text-sm font-bold">دسته‌بندی‌ها ({categories?.length ?? 0})</h2>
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
                  <Badge variant="secondary">{c.products_count} کالا</Badge>
                  <button onClick={() => delCat.mutate(c.id)} className="text-red-400 hover:text-red-300">
                    <Ic name="trash" className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Brands */}
        <div className="rounded-2xl border border-border-soft bg-card/60 p-4 space-y-4">
          <h2 className="text-sm font-bold">برندها ({brands?.length ?? 0})</h2>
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
                <Badge variant="outline">{b.country || 'بین‌المللی'}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
