import * as React from 'react'
import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'w-full min-h-[72px] rounded-md bg-input border border-border-soft px-3.5 py-2.5 text-[13.5px] text-foreground placeholder:text-grey-4 outline-none transition-colors focus:border-ring resize-y',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
