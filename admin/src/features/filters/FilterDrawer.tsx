import { useState } from 'react'
import { Ic } from '@/icons'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Accordion, AccordionItem, AccordionTrigger, AccordionContent,
} from '@/components/ui/accordion'
import PanelHeader from '@/components/shared/PanelHeader'
import { useFiltersStore } from '@/stores/filters'

export default function FilterDrawer({ onClose }: { onClose: () => void }) {
  const currentStatus = useFiltersStore((s) => s.status)
  const setStatus = useFiltersStore((s) => s.setStatus)
  const resetFilters = useFiltersStore((s) => s.reset)

  const [draftStatus, setDraftStatus] = useState<string[]>(currentStatus)

  const toggleStatus = (val: string) => {
    setDraftStatus((prev) =>
      prev.includes(val) ? prev.filter((s) => s !== val) : [...prev, val],
    )
  }

  const onApply = () => {
    setStatus(draftStatus)
    onClose()
  }

  const clearAll = () => {
    setDraftStatus([])
    resetFilters()
  }

  return (
    <div className="flex h-full flex-col">
      <PanelHeader
        className="py-3.5"
        title={<span className="text-[15px] font-extrabold">فیلترهای پیشرفته</span>}
        action={
          <button
            onClick={clearAll}
            className="flex cursor-pointer items-center gap-1 text-[11.5px] text-grey-3 hover:text-foreground [&_svg]:size-3"
          >
            <Ic name="x" /> پاک‌کردن همه
          </button>
        }
        onClose={onClose}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
        <Accordion type="single" collapsible defaultValue="status">
          <AccordionItem value="status">
            <AccordionTrigger className="text-sm font-semibold">وضعیت</AccordionTrigger>
            <AccordionContent className="space-y-1">
              {[
                { label: 'فعال / منتشر شده', value: 'active' },
                { label: 'پیش‌نویس / در انتظار', value: 'pending' },
                { label: 'غیرفعال / بایگانی', value: 'inactive' },
              ].map((item) => (
                <label
                  key={item.value}
                  className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-white/4"
                >
                  <Checkbox
                    checked={draftStatus.includes(item.value)}
                    onCheckedChange={() => toggleStatus(item.value)}
                  />
                  <span className="text-[13px]">{item.label}</span>
                </label>
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="border-t border-border-soft p-4 flex gap-2">
        <Button className="flex-1" onClick={onApply}>
          اعمال فیلترها
        </Button>
        <Button variant="outline" onClick={onClose}>
          انصراف
        </Button>
      </div>
    </div>
  )
}
