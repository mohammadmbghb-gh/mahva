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
import { createSampleItem, updateSampleItem, getSampleItem } from '@/services/sample-api'
import type { SampleItem, ItemStatus } from '@/types'

interface SampleItemModalProps {
  open: boolean
  itemId?: string | null
  onOpenChange: (open: boolean) => void
  onSuccess?: (item: SampleItem) => void
}

export default function SampleItemModal({
  open,
  itemId,
  onOpenChange,
  onSuccess,
}: SampleItemModalProps) {
  const isEditing = Boolean(itemId && itemId !== 'new')

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('نرم‌افزار')
  const [status, setStatus] = useState<ItemStatus>('published')
  const [price, setPrice] = useState<string>('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setError(null)
      if (isEditing && itemId) {
        setLoading(true)
        getSampleItem(itemId)
          .then((it) => {
            setTitle(it.title)
            setCategory(it.category)
            setStatus(it.status)
            setPrice(it.price ? String(it.price) : '')
            setDescription(it.description || '')
            setTags(it.tags?.join('، ') || '')
          })
          .catch(() => setError('دریافت اطلاعات با خطا مواجه شد.'))
          .finally(() => setLoading(false))
      } else {
        setTitle('')
        setCategory('نرم‌افزار')
        setStatus('published')
        setPrice('')
        setDescription('')
        setTags('')
      }
    }
  }, [open, isEditing, itemId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('عنوان الزامی است.')
      return
    }

    try {
      setSubmitting(true)
      setError(null)

      const parsedTags = tags
        .split(/[،,]/)
        .map((t) => t.trim())
        .filter(Boolean)

      let result: SampleItem
      if (isEditing && itemId) {
        result = await updateSampleItem(itemId, {
          title,
          category,
          status,
          price: price ? Number(price) : undefined,
          description,
          tags: parsedTags,
        })
      } else {
        result = await createSampleItem({
          title,
          category,
          status,
          price: price ? Number(price) : undefined,
          description,
          tags: parsedTags,
        })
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
            {isEditing ? 'ویرایش اطلاعات آیتم' : 'افزودن آیتم جدید'}
          </DialogTitle>
          <DialogDescription className="text-xs text-grey-3">
            فرم زیر را تکمیل کرده و دکمه ثبت را کلیک کنید.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-8 text-center text-sm text-grey-3">در حال بارگذاری...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            {error && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-400">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-grey-2">عنوان آیتم *</label>
              <Input
                placeholder="عنوان خدمت یا محصول..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">دسته‌بندی</label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="دسته‌بندی" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="نرم‌افزار">نرم‌افزار</SelectItem>
                    <SelectItem value="مالی">مالی و پرداخت</SelectItem>
                    <SelectItem value="ارتباطات">ارتباطات</SelectItem>
                    <SelectItem value="لجستیک">لجستیک</SelectItem>
                    <SelectItem value="پشتیبانی">پشتیبانی</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">وضعیت انتشار</label>
                <Select value={status} onValueChange={(v: ItemStatus) => setStatus(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="وضعیت" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">منتشر شده</SelectItem>
                    <SelectItem value="draft">پیش‌نویس</SelectItem>
                    <SelectItem value="archived">بایگانی شده</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">قیمت / مبلغ (تومان)</label>
                <Input
                  dir="ltr"
                  type="number"
                  placeholder="مثلاً: 1500000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">برچسب‌ها (با ویرگول جدا کنید)</label>
                <Input
                  placeholder="مالی، پرداخت، امنیت"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-grey-2">توضیحات تکمیلی</label>
              <Textarea
                placeholder="توضیحات کوتاه درباره آیتم..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            <DialogFooter className="mt-6 gap-2 sm:justify-start">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'در حال ذخیره...' : isEditing ? 'ذخیره تغییرات' : 'افزودن آیتم'}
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
