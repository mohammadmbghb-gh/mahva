import { Ic } from '@/icons'
import { cn } from '@/lib/utils'
import type { ViewMode } from '@/stores/view-mode'

type ViewToggleProps = {
  value: ViewMode
  onChange: (mode: ViewMode) => void
  className?: string
}

const OPTIONS: { mode: ViewMode; icon: 'list' | 'grid'; title: string }[] = [
  { mode: 'list', icon: 'list', title: 'نمایش جدولی' },
  { mode: 'grid', icon: 'grid', title: 'نمایش کارتی' },
]

/* کنترل سگمنتی دو حالته برای جابه‌جایی بین نمای جدول (list) و کارت (grid) */
export default function ViewToggle({ value, onChange, className }: ViewToggleProps) {
  return (
    <div
      role="group"
      aria-label="حالت نمایش"
      className={cn(
        'flex h-10 items-center gap-1 rounded-lg border border-border-soft bg-white/5 p-1',
        className,
      )}
    >
      {OPTIONS.map(({ mode, icon, title }) => {
        const active = value === mode
        return (
          <button
            key={mode}
            type="button"
            onClick={() => onChange(mode)}
            title={title}
            aria-label={title}
            aria-pressed={active}
            className={cn(
              'flex size-8 items-center justify-center rounded-md transition-colors [&_svg]:size-4',
              active
                ? 'bg-white/10 text-foreground'
                : 'text-grey-3 hover:text-grey-2',
            )}
          >
            <Ic name={icon} />
          </button>
        )
      })}
    </div>
  )
}
