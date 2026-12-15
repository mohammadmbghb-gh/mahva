import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors cursor-pointer select-none disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring outline-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-sm hover:brightness-110',
        destructive: 'bg-destructive text-white hover:bg-destructive/90 shadow-sm',
        secondary: 'bg-white/8 text-grey-1 border border-border-soft hover:bg-white/12',
        ghost: 'text-grey-2 hover:bg-white/8 hover:text-foreground',
        outline: 'border border-border bg-transparent text-grey-1 hover:bg-white/6',
        white: 'bg-white text-[#1c1c20] hover:bg-grey-1',
      },
      size: {
        default: 'h-10 px-5 rounded-md text-[13.5px]',
        sm: 'h-8 px-3.5 rounded-sm text-[12.5px]',
        lg: 'h-11 px-6 rounded-lg text-sm',
        icon: 'size-10 rounded-md',
        'icon-sm': 'size-8 rounded-sm',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

type ButtonProps = React.ComponentProps<'button'> & VariantProps<typeof buttonVariants>

function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export { Button, buttonVariants }
export type { ButtonProps }
