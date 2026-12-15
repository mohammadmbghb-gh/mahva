import * as React from 'react'
import { Ic } from '@/icons'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

type PanelHeaderProps = {
  title: React.ReactNode
  action?: React.ReactNode
  onShare?: () => void
  onClose?: () => void
  className?: string
}

/* هدر مشترک ستون چپ (پنل جزئیات / دراور فیلتر): عنوان + اکشن‌ها + بستن */
export function PanelHeader({ title, action, onShare, onClose, className }: PanelHeaderProps) {
  return (
    <div className={cn('flex items-center gap-2 px-4 py-3', className)}>
      <div className="min-w-0 flex-1">{title}</div>
      {action}
      {onShare && (
        <Button variant="ghost" size="icon-sm" onClick={onShare} className="rounded-full bg-white/7 [&_svg]:size-3.5">
          <Ic name="share" />
        </Button>
      )}
      {onClose && (
        <Button variant="ghost" size="icon-sm" onClick={onClose} className="rounded-full bg-white/7 [&_svg]:size-3.5">
          <Ic name="x" />
        </Button>
      )}
    </div>
  )
}

export default PanelHeader
