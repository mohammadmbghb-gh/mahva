import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center justify-center gap-1 whitespace-nowrap font-medium rounded-full px-2.5 py-0.5 text-[11.5px] leading-5',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        secondary: 'bg-white/8 text-grey-2 border border-border-soft',
        outline: 'border border-border-soft text-foreground bg-transparent',
        destructive: 'bg-destructive/15 text-rose-400 border border-destructive/30',
        success: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
        count: 'bg-white/10 text-grey-2 min-w-5 px-1.5 text-[11px]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

function Badge({ className, variant, ...props }: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
