import { useState, useMemo, useEffect, useRef, type ReactNode } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { cn } from '@/lib/utils'
import { Ic } from '@/icons'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

type MultiSelectProps = {
  label?: string
  items?: string[]
  selected: string[]
  onChange: (selected: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  className?: string
  contentClassName?: string
  searchable?: boolean
  trigger?: ReactNode | ((open: boolean) => ReactNode)
  closeOnSelect?: boolean
  queryKey?: readonly unknown[]
  loadOptions?: (params: { query: string; page: number }) => Promise<{ items: string[]; nextPage?: number }>
}

export default function MultiSelect({
  label,
  items = [],
  selected,
  onChange,
  placeholder = 'انتخاب زبان‌ها…',
  searchPlaceholder = 'جستجو…',
  className,
  contentClassName,
  searchable = true,
  trigger,
  closeOnSelect = false,
  queryKey,
  loadOptions,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const infinite = useInfiniteQuery({
    queryKey: [...(queryKey ?? ['multi-select-options']), query],
    queryFn: ({ pageParam }) => loadOptions!({ query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: open && !!loadOptions,
  })

  useEffect(() => {
    if (open && searchable) {
      setTimeout(() => searchRef.current?.focus(), 50)
    }
  }, [open, searchable])

  const setPopoverOpen = (nextOpen: boolean) => {
    if (!nextOpen) setQuery('')
    setOpen(nextOpen)
  }

  const filtered = useMemo(() => {
    if (loadOptions) return infinite.data?.pages.flatMap((page) => page.items) ?? []
    return query ? items.filter((i) => i.includes(query)) : items
  }, [items, query, loadOptions, infinite.data])

  const onListScroll = () => {
    const list = listRef.current
    if (!list || !loadOptions || !infinite.hasNextPage || infinite.isFetchingNextPage) return
    if (list.scrollTop + list.clientHeight >= list.scrollHeight - 24) infinite.fetchNextPage()
  }

  const toggle = (lang: string) => {
    onChange(
      selected.includes(lang)
        ? selected.filter((l) => l !== lang)
        : [...selected, lang],
    )

    if (closeOnSelect) setOpen(false)
  }

  const renderedTrigger = typeof trigger === 'function' ? trigger(open) : trigger

  return (
    <div className={cn(className)}>
      {label && <p className="mb-1.5 text-[12px] font-semibold text-grey-2">{label}</p>}

      <Popover open={open} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          {renderedTrigger ?? (
            <button
              type="button"
              className={cn(
                'flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-lg border border-border-soft bg-white/5 px-3 py-2 text-right text-[13px] outline-none transition-colors hover:bg-white/9',
                open && 'border-red-mid/50',
              )}
            >
              {selected.length === 0 ? (
                <span className="text-grey-4">{placeholder}</span>
              ) : (
                selected.map((l) => (
                  <span
                    key={l}
                    className="flex items-center gap-1 rounded-md bg-red-mid/20 px-2 py-0.5 text-[11.5px] text-red-mid"
                  >
                    {l}
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => { e.stopPropagation(); toggle(l) }}
                      className="cursor-pointer"
                    >
                      <Ic name="x" className="size-3" />
                    </span>
                  </span>
                ))
              )}
              <Ic name="chevDown" className="me-auto size-4 shrink-0 opacity-60" />
            </button>
          )}
        </PopoverTrigger>

        <PopoverContent
          align="start"
          sideOffset={6}
          className={cn(
            'z-[100] max-h-56 w-[var(--radix-popover-trigger-width)] overflow-y-hidden rounded-lg border border-border-soft bg-[#27282e] p-0 shadow-[0_16px_48px_rgba(0,0,0,.5)]',
            contentClassName,
          )}
        >
          {searchable && (
            <div className="border-b border-border-soft p-2">
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-md border border-border-soft bg-white/5 px-3 py-1.5 text-[12.5px] text-grey-2 outline-none transition-colors placeholder:text-grey-4 focus:border-red-mid/50"
              />
            </div>
          )}
          <div ref={listRef} onScroll={onListScroll} className="max-h-48 overflow-y-auto p-1.5">
            {infinite.isLoading ? (
              <p className="px-3 py-4 text-center text-[12px] text-grey-4">در حال بارگذاری…</p>
            ) : filtered.length === 0 ? (
              <p className="px-3 py-4 text-center text-[12px] text-grey-4">نتیجه‌ای یافت نشد</p>
            ) : (
              filtered.map((lang) => {
                const active = selected.includes(lang)
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggle(lang)}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-[13px] transition-colors hover:bg-white/8',
                      active ? 'text-foreground' : 'text-grey-2',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-4 shrink-0 items-center justify-center rounded border text-[10px] transition-colors',
                        active ? 'border-red-mid bg-red-mid text-white' : 'border-border-soft',
                      )}
                    >
                      {active && <Ic name="check" className="size-3" />}
                    </span>
                    {lang}
                  </button>
                )
              })
            )}
            {infinite.isFetchingNextPage && (
              <div className="flex items-center justify-center gap-2 px-3 py-2 text-[11.5px] text-grey-3">
                <span className="size-3 animate-spin rounded-full border border-white/20 border-t-red-mid" />
                بارگذاری موارد بیشتر…
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
