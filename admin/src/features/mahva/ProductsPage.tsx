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
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminBrands,
  fetchAdminCategories,
  fetchAdminProducts,
  formatToman,
  updateAdminProduct,
  type AdminProduct,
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

export default function ProductsPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdminProduct | null>(null)

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [categoryId, setCategoryId] = useState<number>(0)
  const [brandId, setBrandId] = useState<number>(0)
  const [shortDesc, setShortDesc] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [howToUse, setHowToUse] = useState('')
  const [imageUrl, setImageUrl] = useState(IMAGE_PRESETS[0].url)
  const [variantTitle, setVariantTitle] = useState('۳۰ میل')
  const [colorHex, setColorHex] = useState('')
  const [sku, setSku] = useState('')
  const [price, setPrice] = useState('750000')
  const [discountPrice, setDiscountPrice] = useState('')
  const [stock, setStock] = useState('15')
  const [isSpecialOffer, setIsSpecialOffer] = useState(false)

  const { data, isLoading } = useQuery({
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
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mahva-admin-products'] }),
  })

  const openCreate = () => {
    setEditing(null)
    setTitle('')
    setSlug(`mahva-prod-${Date.now()}`)
    setCategoryId(categories?.[0]?.id ?? 1)
    setBrandId(brands?.[0]?.id ?? 1)
    setShortDesc('')
    setIngredients('')
    setHowToUse('')
    setImageUrl(IMAGE_PRESETS[0].url)
    setVariantTitle('۳۰ میل')
    setColorHex('')
    setSku(`MHV-${Math.floor(1000 + Math.random() * 9000)}`)
    setPrice('750000')
    setDiscountPrice('')
    setStock('15')
    setIsSpecialOffer(false)
    setModalOpen(true)
  }

  const openEdit = (p: AdminProduct) => {
    setEditing(p)
    setTitle(p.title)
    setSlug(p.slug)
    setCategoryId(p.category)
    setBrandId(p.brand)
    setShortDesc(p.short_description)
    setIngredients(p.ingredients)
    setHowToUse(p.how_to_use)
    setImageUrl(p.images[0]?.image_url || IMAGE_PRESETS[0].url)
    const v = p.variants[0]
    setVariantTitle(v?.title || 'استاندارد')
    setColorHex(v?.color_hex || '')
    setSku(v?.sku || `MHV-${p.id}`)
    setPrice(String(v?.price ?? 0))
    setDiscountPrice(v?.discount_price ? String(v.discount_price) : '')
    setStock(String(v?.stock ?? 0))
    setIsSpecialOffer(p.is_special_offer)
    setModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    saveMut.mutate({
      title,
      slug,
      category: Number(categoryId),
      brand: Number(brandId),
      short_description: shortDesc,
      ingredients,
      how_to_use: howToUse,
      is_special_offer: isSpecialOffer,
      is_featured: true,
      is_active: true,
      variants_input: [
        {
          title: variantTitle,
          color_hex: colorHex,
          sku,
          price: Number(price),
          discount_price: discountPrice ? Number(discountPrice) : null,
          stock: Number(stock),
          is_default: true,
        },
      ],
      images_input: [{ image_url: imageUrl, alt_text: title, is_primary: true }],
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
              const v = p.variants[0]
              const totalStock = p.variants.reduce((acc, item) => acc + item.stock, 0)
              return (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="p-3">
                    <div className="flex items-center gap-2.5">
                      <img src={p.images[0]?.image_url || IMAGE_PRESETS[0].url} alt={p.title} className="size-10 rounded-lg object-cover bg-white/5" />
                      <div className="max-w-[260px]">
                        <div className="font-semibold text-foreground truncate">{p.title}</div>
                        <div className="text-[11px] text-grey-3">{p.variants.length} تنوع</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-grey-2">{p.category_name} · {p.brand_name}</td>
                  <td className="p-3 font-bold text-foreground">
                    {v ? formatToman(v.discount_price || v.price) : '-'}
                  </td>
                  <td className="p-3">
                    <Badge variant="outline" className={totalStock <= 5 ? 'border-amber-500/30 text-amber-400' : ''}>
                      {totalStock.toLocaleString('fa-IR')} عدد
                    </Badge>
                  </td>
                  <td className="p-3 text-grey-2">{p.sales_count.toLocaleString('fa-IR')}</td>
                  <td className="p-3">
                    {p.is_special_offer ? (
                      <Badge className="bg-primary/20 text-primary border border-primary/30">شگفت‌انگیز</Badge>
                    ) : (
                      <Badge variant="secondary">عادی</Badge>
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <Button variant="outline" size="sm" onClick={() => openEdit(p)} className="h-7 px-2">
                        <Ic name="pencil" className="size-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => delMut.mutate(p.id)}
                        className="h-7 px-2 text-red-400 hover:text-red-300"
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
        <DialogContent className="max-w-xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'ویرایش محصول' : 'افزودن محصول جدید'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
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
                <label className="text-grey-2">تصویر محصول</label>
                <select value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full h-9 rounded-lg border border-border bg-card px-2">
                  {IMAGE_PRESETS.map((img) => <option key={img.url} value={img.url}>{img.label}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-grey-2">تنوع (حجم / رنگ)</label>
                <Input value={variantTitle} onChange={(e) => setVariantTitle(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <label className="text-grey-2">کد رنگ HEX (اختیاری)</label>
                <Input value={colorHex} onChange={(e) => setColorHex(e.target.value)} placeholder="#C97B84" dir="ltr" />
              </div>
              <div className="space-y-1">
                <label className="text-grey-2">قیمت اصلی (تومان)</label>
                <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required dir="ltr" />
              </div>
              <div className="space-y-1">
                <label className="text-grey-2">قیمت با تخفیف (اختیاری)</label>
                <Input type="number" value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value)} dir="ltr" />
              </div>
              <div className="space-y-1">
                <label className="text-grey-2">موجودی</label>
                <Input type="number" value={stock} onChange={(e) => setStock(e.target.value)} required dir="ltr" />
              </div>
              <div className="space-y-1">
                <label className="text-grey-2">کد SKU</label>
                <Input value={sku} onChange={(e) => setSku(e.target.value)} required dir="ltr" />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-grey-2">توضیح کوتاه</label>
                <Input value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-grey-2">ترکیبات مؤثر</label>
                <Input value={ingredients} onChange={(e) => setIngredients(e.target.value)} />
              </div>
              <label className="flex items-center gap-2 sm:col-span-2 pt-1 cursor-pointer">
                <input type="checkbox" checked={isSpecialOffer} onChange={(e) => setIsSpecialOffer(e.target.checked)} />
                <span>نمایش در بخش پیشنهاد شگفت‌انگیز صفحه اول</span>
              </label>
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
    </div>
  )
}
