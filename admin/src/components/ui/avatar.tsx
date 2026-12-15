import * as React from 'react'
import { cn } from '@/lib/utils'

type AvatarProps = React.ComponentProps<'div'> & {
  tone?: string
  letter?: string
  ring?: boolean
  /** URL تصویر واقعی؛ اگر باشد به‌جای گرادیان+حرف نمایش داده می‌شود. */
  src?: string | null
}

/* Hosseinieh letter-avatar: gradient circle + Persian initial
   اگر src داده شود، تصویر واقعی نمایش داده می‌شود و گرادیان حذف می‌شود. */
function Avatar({ className, tone, letter = 'م', ring = false, src, children, ...props }: AvatarProps) {
  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center rounded-full text-white select-none',
        !src && tone,
        src && 'overflow-hidden',
        ring && 'ring-2 ring-red-mid/70 ring-offset-2 ring-offset-background',
        className,
      )}
      {...props}
    >
      {src ? (
        <img src={src} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        children ?? letter
      )}
    </div>
  )
}

export { Avatar }
