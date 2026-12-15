import * as React from 'react'
import { Ic } from '@/icons'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'

/* ── Pagination root ── */
function Pagination({ className, ...props }: React.ComponentProps<'nav'>) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      className={cn('mx-auto flex w-full justify-center', className)}
      {...props}
    />
  )
}
Pagination.displayName = 'Pagination'

/* ── Content (flex row) ── */
const PaginationContent = React.forwardRef<HTMLUListElement, React.ComponentProps<'ul'>>(
  ({ className, ...props }, ref) => (
    <ul ref={ref} className={cn('flex flex-row items-center gap-1', className)} {...props} />
  ),
)
PaginationContent.displayName = 'PaginationContent'

/* ── Item (single list item) ── */
const PaginationItem = React.forwardRef<HTMLLIElement, React.ComponentProps<'li'>>(
  ({ className, ...props }, ref) => <li ref={ref} className={cn('', className)} {...props} />,
)
PaginationItem.displayName = 'PaginationItem'

/* ── Link (page number button) — uses Button's secondary variant styling ── */
type PaginationLinkProps = {
  isActive?: boolean
  disabled?: boolean
  size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm'
} & React.ComponentProps<'button'>

function PaginationLink({ className, isActive, disabled, size = 'icon-sm', ...props }: PaginationLinkProps) {
  return (
    <button
      className={cn(
        buttonVariants({
          variant: isActive ? 'default' : 'secondary',
          size,
        }),
        disabled && 'pointer-events-none opacity-40',
        className,
      )}
      disabled={disabled}
      {...props}
    />
  )
}
PaginationLink.displayName = 'PaginationLink'

/* ── Previous button ── */
function PaginationPrevious({ className, ...props }: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="icon-sm"
      className={cn('gap-1 [&_svg]:size-3.5', className)}
      {...props}
    >
      <Ic name="chevronRight" />
    </PaginationLink>
  )
}
PaginationPrevious.displayName = 'PaginationPrevious'

/* ── Next button ── */
function PaginationNext({ className, ...props }: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="icon-sm"
      className={cn('gap-1 [&_svg]:size-3.5', className)}
      {...props}
    >
      <Ic name="chevronLeft" />
    </PaginationLink>
  )
}
PaginationNext.displayName = 'PaginationNext'

/* ── Ellipsis ── */
function PaginationEllipsis({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      aria-hidden
      className={cn('flex h-8 w-8 items-center justify-center', className)}
      {...props}
    >
      <Ic name="moreHorizontal" className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  )
}
PaginationEllipsis.displayName = 'PaginationEllipsis'

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
}
