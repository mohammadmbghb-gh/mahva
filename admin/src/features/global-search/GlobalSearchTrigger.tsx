import { Ic } from '@/icons'
import { useGlobalSearchStore } from '@/stores/global-search'

const isMac =
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)

export default function GlobalSearchTrigger() {
  const setOpen = useGlobalSearchStore((s) => s.setOpen)

  return (
    <>
      {/* دسکتاپ: پیلِ شبیه اینپوت با میانبر صفحه‌کلید */}
      <div className="hidden h-10 w-[300px] items-center gap-1.5 rounded-full border border-border-soft bg-white/5 ps-4 pe-2 transition-colors focus-within:border-ring hover:bg-white/8 md:flex">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="باز کردن جستجو"
          className="flex min-w-0 flex-1 cursor-text items-center gap-2.5 bg-transparent text-right outline-none [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-grey-3"
        >
          <Ic name="search" />
          <span className="min-w-0 flex-1 truncate text-xs text-grey-3">
            جستجو یا اجرای فرمان...
          </span>
          <kbd className="flex shrink-0 items-center gap-0.5 rounded-md border border-border-soft bg-white/5 px-1.5 py-0.5 text-[10px] font-sans text-grey-3">
            {isMac ? '⌘' : 'Ctrl'} K
          </kbd>
        </button>
      </div>

      {/* موبایل: دکمهٔ آیکونی کوچک */}
      <div className="flex items-center gap-1.5 md:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="باز کردن جستجو"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-soft bg-white/5 text-grey-3 transition-colors hover:bg-white/8 [&_svg]:size-4"
        >
          <Ic name="search" />
        </button>
      </div>
    </>
  )
}
