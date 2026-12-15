import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Ic } from '@/icons'
import { cn } from '@/lib/utils'

const Sheet = DialogPrimitive.Root
const SheetTrigger = DialogPrimitive.Trigger
const SheetClose = DialogPrimitive.Close
const SheetPortal = DialogPrimitive.Portal

function SheetOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn('fixed inset-0 z-40 bg-black/45 anim-fade', className)}
      {...props}
    />
  )
}

const sideClasses: Record<'right' | 'left' | 'top' | 'bottom', string> = {
  right: 'inset-y-0 right-0 w-3/4 max-w-sm border-s anim-sheet-right',
  left: 'inset-y-0 left-0 w-3/4 max-w-sm border-e anim-sheet-left',
  top: 'inset-x-0 top-0 h-auto border-b anim-sheet-top',
  bottom: 'inset-x-0 bottom-0 h-auto border-t anim-sheet-bottom',
}

type SheetContentProps = React.ComponentProps<typeof DialogPrimitive.Content> & {
  side?: 'right' | 'left' | 'top' | 'bottom'
  overlay?: boolean
}

function SheetContent({ className, children, side = 'right', overlay = true, ...props }: SheetContentProps) {
  return (
    <SheetPortal>
      {overlay && <SheetOverlay />}
      <DialogPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          'fixed z-50 flex flex-col gap-4 bg-[#26272c] shadow-[-18px_0_50px_rgba(0,0,0,.45)] border-border-soft outline-none',
          sideClasses[side],
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close className="absolute end-4 top-4 flex size-7 items-center justify-center rounded-full bg-white/7 text-grey-2 transition-colors hover:bg-white/12 [&_svg]:size-3.5">
          <Ic name="x" />
          <span className="sr-only">بستن</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="sheet-header" className={cn('flex flex-col gap-1 p-4', className)} {...props} />
}

function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="sheet-footer" className={cn('mt-auto flex flex-col gap-2 p-4', className)} {...props} />
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="sheet-title" className={cn('font-semibold', className)} {...props} />
}

function SheetDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="sheet-description"
      className={cn('text-[12px] text-grey-3', className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetPortal,
  SheetOverlay,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
