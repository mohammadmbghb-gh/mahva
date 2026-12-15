import * as React from 'react'
import { Command as CommandPrimitive } from 'cmdk'
import { Ic } from '@/icons'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'

/* ──────────────────────────────────────────────────────────────────────────
 * Command — لایهٔ نازک روی cmdk با توکن‌های حسینیه و RTL.
 * مبنای Command Palette سراسری (GlobalSearchDialog). فیلتر/مرتب‌سازی پیش‌فرض
 * cmdk قابل غیرفعال‌سازی است (shouldFilter={false}) تا نتایج سمت سرویس بیایند.
 * ────────────────────────────────────────────────────────────────────────── */

function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-xl bg-[#27282e] text-foreground',
        className,
      )}
      {...props}
    />
  )
}

/**
 * CommandDialog — پوستهٔ Dialog مرکزی برای Command Palette.
 * عرض ~۸۰۰px، کمی متمایل به بالا، max-h ~۷۲vh؛ روی موبایل تقریباً تمام‌عرض.
 */
function CommandDialog({
  open,
  onOpenChange,
  title = 'جستجوی سراسری',
  description = 'جستجو در آهنگ‌ها، مداحان، سخنرانان و آلبوم‌ها',
  className,
  children,
  ...props
}: React.ComponentProps<typeof Command> & {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'left-1/2 top-[12vh] w-[calc(100vw-2rem)] max-w-[800px] -translate-x-1/2 translate-y-0',
          'overflow-hidden border-border-soft bg-[#27282e] p-0 shadow-[0_30px_90px_rgba(0,0,0,.6)]',
          className,
        )}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <Command
          shouldFilter={false}
          className="max-h-[72vh] [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:text-grey-3"
          {...props}
        >
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  trailing,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & {
  /** اسلات انتهای فیلد (مثلاً دکمهٔ میکروفون جستجوی صوتی) */
  trailing?: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-2.5 border-b border-border-soft px-4 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-grey-3">
      <Ic name="search" />
      <CommandPrimitive.Input
        className={cn(
          'h-13 flex-1 bg-transparent py-3.5 text-[13.5px] text-foreground outline-none placeholder:text-grey-4 disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      />
      {trailing}
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      className={cn('max-h-[60vh] min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-2', className)}
      {...props}
    />
  )
}

function CommandEmpty(props: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return <CommandPrimitive.Empty className="py-10 text-center text-[12.5px] text-grey-3" {...props} />
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      className={cn('overflow-hidden text-foreground', className)}
      {...props}
    />
  )
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator className={cn('mx-2 my-1 h-px bg-border-soft', className)} {...props} />
  )
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      className={cn(
        'relative flex cursor-pointer select-none items-center gap-3 rounded-lg px-2.5 py-2 outline-none',
        'transition-colors data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50',
        'data-[selected=true]:bg-[rgba(157,33,33,.18)] data-[selected=true]:text-foreground',
        className,
      )}
      {...props}
    />
  )
}

/** میان‌بر صفحه‌کلید — در RTL سمت چپ ردیف می‌نشیند (ms-auto). */
function CommandShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'ms-auto inline-flex items-center gap-1 text-[10.5px] tracking-widest text-grey-3',
        className,
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
}
