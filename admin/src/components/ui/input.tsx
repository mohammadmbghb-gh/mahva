import * as React from 'react'
import { cn } from '@/lib/utils'

function Input({ className, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'w-full h-11 rounded-md bg-input border border-border-soft px-3.5 text-[13.5px] text-foreground placeholder:text-grey-4 outline-none transition-colors focus:border-ring',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
