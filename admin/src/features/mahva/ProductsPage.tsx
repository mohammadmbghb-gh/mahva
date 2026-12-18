import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ic } from '@/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import DeleteConfirmDialog from '@/components/shared/DeleteConfirmDialog'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminBrands,
  fetchAdminCategories,
  fetchAdminProducts,
  formatToman,
  updateAdminProduct,
  type AdminProduct,
  type AdminProductImage,
} from '@/services/mahva-admin-api'

const IMAGE_PRESETS = [
  { label: 'سرم قطره‌چکانی', url: '/media/mahva/products/serum.webp' },
  { label: 'سرم ویتامین C', url: '/media/mahva/products/vitamin-c.webp' },
  { label: 'شوینده و ضدآفتاب', url: '/media/mahva/products/cleanser.webp' },
  { label: 'آبرسان و کرم', url: '/media/mahva/products/moisturizer.webp' },
  { label: 'رژ لب مات', url: '/media/mahva/products/lipstick.webp' },
  { label: 'پنکک و پودر', url: '/media/mahva/products/compact.webp' },
  { label: 'رژ گونه', url: '/media/mahva/products/blush.webp' },
  { label: 'براش آرایشی', url: '/media/mahva/products/brush.webp' },
]

interface VariantDraft {
  id?: number
  title: string
  color_hex: string
  sku: string
  price: string
  discount_price: string
  stock: string
  is_default: boolean
}

function makeEmptyVariant(isDefault = false): VariantDraft {
  return {
    title: '۳۰ میل',
    color_hex: '',
    sku: `MHV-${Math.floor(1000 + Math.random() * 9000)}`,
    price: '750000',
    discount_price: '',
    stock: '15',
    is_default: isDefault,
  }
}

export default function ProductsPage() {
  const qc = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdminProduct | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null)

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [categoryId, setCategoryId] = useState<number>(0)
  const [brandId, setBrandId] = useState<number>(0)
  const [shortDesc, setShortDesc] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [howToUse, setHowToUse] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [imageUrl, setImageUrl] = useState(IMAGE_PRESETS[0].url)
  const [extraImages, setExtraImages] = useState<AdminProductImage[]>([])
  const [variants, setVariants] = useState<VariantDraft[]>([makeEmptyVariant(true)])
  const [isSpecialOffer, setIsSpecialOffer] = useState(false)
  const [isFeatured, setIsFeatured] = useState(true)
  const [isActive, setIsActive] = useState(true)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['mahva-admin-products', search],
    queryFn: () => fetchAdminProducts(search),
  })
  const { data: categories } = useQuery({ queryKey: ['mahva-admin-cats'], queryFn: fetchAdminCategories })
  const { data: brands } = useQuery({ queryKey: ['mahva-admin-brands'], queryFn: fetchAdminBrands })

  const saveMut = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing ? updateAdminProduct(editing.id, payload) : createAdminProduct(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mahva-admin-products'] })
      qc.invalidateQueries({ queryKey: ['mahva-admin-dashboard'] })
      setModalOpen(false)
    },
  })

  const delMut = useMutation({
    mutationFn: deleteAdminProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mahva-admin-products'] })
      qc.invalidateQueries({ queryKey: ['mahva-admin-dashboard'] })
      setDeleteTarget(null)
    },
  })

  const openCreate = () => {
    saveMut.reset()
    setEditing(null)
    setTitle('')
    setSlug(`mahva-prod-${Date.now()}`)
    setCategoryId(categories?.[0]?.id ?? 1)
    setBrandId(brands?.[0]?.id ?? 1)
    setShortDesc('')
    setIngredients('')
    setHowToUse('')
    setExpiryDate('')
    setImageUrl(IMAGE_PRESETS[0].url)
    setExtraImages([])
    setVariants([makeEmptyVariant(true)])
    setIsSpecialOffer(false)
    setIsFeatured(true)
    setIsActive(true)
    setModalOpen(true)
  }

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreate()
      const next = new URLSearchParams(searchParams)
      next.delete('new')
      setSearchParams(next, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const openEdit = (p: AdminProduct) => {
    saveMut.reset()
    setEditing(p)
    setTitle(p.title)
    setSlug(p.slug)
    setCategoryId(p.category)
    setBrandId(p.brand)
    setShortDesc(p.short_description)
    setIngredients(p.ingredients)
    setHowToUse(p.how_to_use)
    setExpiryDate(p.expiry_date || '')
    const primary = p.images.find((img) => img.is_primary) || p.images[0]
    setImageUrl(primary?.image_url || IMAGE_PRESETS[0].url)
    setExtraImages(p.images.filter((img) => img !== primary))
    setVariants(
      p.variants.length > 0
        ? p.variants.map((v) => ({
            id: v.id,
            title: v.title,
            color_hex: v.color_hex || '',
            sku: v.sku,
            price: String(v.price ?? 0),
            discount_price: v.discount_price ? String(v.discount_price) : '',
            stock: String(v.stock ?? 0),
            is_default: v.is_default,
          }))
        : [makeEmptyVariant(true)],
    )
    setIsSpecialOffer(p.is_special_offer)
    setIsFeatured(p.is_featured)
    setIsActive(p.is_active)
    setModalOpen(true)
  }

  const updateVariantField = (idx: number, patch: Partial<VariantDraft>) => {
    setVariants((prev) =>
      prev.map((item, i) => {
        if (patch.is_default) {
          return i === idx ? { ...item, ...patch, is_default: true } : { ...item, is_default: false }
        }
        return i === idx ? { ...item, ...patch } : item
      }),
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const normalizedVariants = variants.map((v, idx) => ({
      ...(v.id ? { id: v.id } : {}),
      title: v.title.trim(),
      color_hex: v.color_hex.trim(),
      sku: v.sku.trim(),
      price: Number(v.price),
      discount_price: v.discount_price ? Number(v.discount_price) : null,
      stock: Number(v.stock),
      is_default: variants.some((x) => x.is_default) ? v.is_default : idx === 0,
    }))

    const imagesPayload = [
      { image_url: imageUrl, alt_text: title, is_primary: true },
      ...extraImages.map((img) => ({
        image_url: img.image_url,
        alt_text: img.alt_text || title,
        is_primary: false,
      })),
    ]

    saveMut.mutate({
      title,
      slug,
      category: Number(categoryId),
      brand: Number(brandId),
      short_description: shortDesc,
      ingredients,
      how_to_use: howToUse,
      expiry_date: expiryDate,
      is_special_offer: isSpecialOffer,
      is_featured: isFeatured,
      is_active: isActive,
      variants_input: normalizedVariants,
      images_input: imagesPayload,
    })
  }

  return (
    <div className="space-y-5 pt-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-foreground">مدیریت محصولات مهوا</h1>
          <p className="text-xs text-grey-3 mt-0.5">افزودن، ویرایش قیمت، تخفیف، موجودی انبار و تنوع رنگ/حجم</p>
        </div>
        <Button onClick={openCreate} className="gap-1.5">
          <Ic name="plus" className="size-4" />
          افزودن محصول جدید
        </Button>
      </div>

      {(isError || delMut.isError) && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          {((delMut.error || error) as Error)?.message || 'خطا در ارتباط با سرور محصولات.'}
        </div>
      )}

      <div className="relative max-w-sm">
        <Ic name="search" className="size-4 text-grey-3 absolute right-3 top-1/2 -translate-y-1/2" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجو نام محصول یا برند..." className="pr-9" />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border-soft bg-card/60">
        <table className="w-full text-right text-xs">
          <thead className="border-b border-border-soft text-grey-3">
            <tr>
              <th className="p-3">محصول</th>
              <th className="p-3">دسته‌بندی / برند</th>
              <th className="p-3">قیمت پایه</th>
              <th className="p-3">موجودی کل</th>
              <th className="p-3">فروش</th>
              <th className="p-3">وضعیت</th>
              <th className="p-3">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-soft/60">
            {(data?.results ?? []).map((p) => {
              const v = p.variants.find((item) => item.is_default) || p.variants[0]
              const totalStock = p.variants.reduce((acc, item) => acc + item.stock, 0)
              const effPrice =
                v && v.discount_price && v.discount_price > 0 && v.discount_price < v.price
                  ? v.discount_price
                  : v?.price
              return (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="p-3">
                    <div className="flex items-center gap-2.5">
                      <img src={p.images[0]?.image_url || IMAGE_PRESETS[0].url} alt={p.title} className="size-10 rounded-lg object-cover bg-white/5" />
                      <div className="max-w-[260px]">
                        <div className="font-semibold text-foreground truncate">{p.title}</div>
                        <div className="text-[11px] text-grey-3">{p.variants.length.toLocaleString('fa-IR')} تنوع</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-grey-2">{p.category_name} · {p.brand_name}</td>
                  <td className="p-3 font-bold text-foreground">
                    {effPrice ? formatToman(effPrice) : '-'}
                  </td>
                  <td className="p-3">
                    <Badge variant="outline" className={totalStock <= 5 ? 'border-amber-500/30 text-amber-400' : ''}>
                      {totalStock.toLocaleString('fa-IR')} عدد
                    </Badge>
                  </td>
                  <td className="p-3 text-grey-2">{p.sales_count.toLocaleString('fa-IR')}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {!p.is_active ? (
                        <Badge variant="outline" className="border-red-500/30 text-red-400">غیرفعال</Badge>
                      ) : p.is_special_offer ? (
                        <Badge className="bg-primary/20 text-primary border border-primary/30">شگفت‌انگیز</Badge>
                      ) : (
                        <Badge variant="secondary">فعال</Badge>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <Button variant="outline" size="sm" onClick={() => openEdit(p)} className="h-7 px-2" aria-label={`ویرایش ${p.title}`}>
                        <Ic name="pencil" className="size-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteTarget(p)}
                        className="h-7 px-2 text-red-400 hover:text-red-300"
                        aria-label={`حذف ${p.title}`}
                      >
                        <Ic name="trash" className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {!isLoading && (data?.results?.length ?? 0) === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-grey-3">محصولی یافت نشد.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'ویرایش محصول' : 'افزودن محصول جدید'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {saveMut.isError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
                {(saveMut.error as Error)?.message || 'ذخیره محصول ناموفق بود.'}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-grey-2">عنوان محصول</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <label className="text-grey-2">دسته‌بندی</label>
                <select value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))} className="w-full h-9 rounded-lg border border-border bg-card px-2">
                  {(categories ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-grey-2">برند</label>
                <select value={brandId} onChange={(e) => setBrandId(Number(e.target.value))} className="w-full h-9 rounded-lg border border-border bg-card px-2">
                  {(brands ?? []).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-grey-2">تصویر اصلی محصول</label>
                <select value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full h-9 rounded-lg border border-border bg-card px-2">
                  {IMAGE_PRESETS.map((img) => <option key={img.url} value={img.url}>{img.label}</option>)}
                  {!IMAGE_PRESETS.some((img) => img.url === imageUrl) && (
                    <option value={imageUrl}>{imageUrl}</option>
                  )}
                </select>
              </div>

              <div className="space-y-2 sm:col-span-2 border-t border-border-soft pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">تنوع‌های محصول ({variants.length.toLocaleString('fa-IR')})</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setVariants((prev) => [...prev, makeEmptyVariant(false)])}
                    className="h-7 text-[11px]"
                  >
                    + افزودن تنوع
                  </Button>
                </div>

                <div className="space-y-2.5">
                  {variants.map((v, idx) => (
                    <div key={v.id ?? `new-${idx}`} className="rounded-xl border border-border-soft bg-background/40 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold">
                          <input
                            type="radio"
                            name="default-variant"
                            checked={v.is_default}
                            onChange={() => updateVariantField(idx, { is_default: true })}
                          />
                          <span>تنوع پیش‌فرض</span>
                        </label>
                        {variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-[11px] text-red-400 hover:underline cursor-pointer"
                          >
                            حذف تنوع
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className="text-[11px] text-grey-3">عنوان (حجم/رنگ)</label>
                          <Input value={v.title} onChange={(e) => updateVariantField(idx, { title: e.target.value })} required />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] text-grey-3">کد رنگ HEX</label>
                          <Input value={v.color_hex} onChange={(e) => updateVariantField(idx, { color_hex: e.target.value })} placeholder="#C97B84" dir="ltr" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] text-grey-3">کد SKU</label>
                          <Input value={v.sku} onChange={(e) => updateVariantField(idx, { sku: e.target.value })} required dir="ltr" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] text-grey-3">قیمت اصلی (تومان)</label>
                          <Input type="number" min={1} value={v.price} onChange={(e) => updateVariantField(idx, { price: e.target.value })} required dir="ltr" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] text-grey-3">قیمت با تخفیف</label>
                          <Input type="number" min={0} value={v.discount_price} onChange={(e) => updateVariantField(idx, { discount_price: e.target.value })} dir="ltr" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] text-grey-3">موجودی</label>
                          <Input type="number" min={0} value={v.stock} onChange={(e) => updateVariantField(idx, { stock: e.target.value })} required dir="ltr" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-grey-2">توضیح کوتاه</label>
                <Input value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-grey-2">ترکیبات مؤثر</label>
                <Input value={ingredients} onChange={(e) => setIngredients(e.target.value)} />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-grey-2">نحوه مصرف</label>
                <Input value={howToUse} onChange={(e) => setHowToUse(e.target.value)} />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-grey-2">تاریخ انقضا (مثلاً ۱۴۰۷/۰۶)</label>
                <Input value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} placeholder="مثلاً ۱۴۰۷/۰۶ یا 2028/09" />
              </div>

              <div className="flex flex-wrap gap-4 sm:col-span-2 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                  <span>محصول فعال باشد</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                  <span>محصول ویژه</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isSpecialOffer} onChange={(e) => setIsSpecialOffer(e.target.checked)} />
                  <span>نمایش در پیشنهاد شگفت‌انگیز</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>انصراف</Button>
              <Button type="submit" disabled={saveMut.isPending}>
                {saveMut.isPending ? 'در حال ذخیره...' : 'ذخیره محصول'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`حذف محصول «${deleteTarget?.title ?? ''}»`}
        description="با تایید حذف، این محصول از کاتالوگ فروشگاه حذف خواهد شد."
        isLoading={delMut.isPending}
        onConfirm={() => deleteTarget && delMut.mutate(deleteTarget.id)}
      />
    </div>
  )
}
