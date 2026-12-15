import { useLocation } from 'react-router-dom'
import { SidebarTrigger } from '@/components/ui/sidebar'
import GlobalSearchTrigger from '@/features/global-search/GlobalSearchTrigger'
import { navigationConfig } from '@/config/navigation'
import { siteConfig } from '@/config/site'

export default function Topbar() {
  const { pathname } = useLocation()

  // پیدا کردن عنوان صفحه بر اساس مسیر از کانفیگ
  let currentTitle = siteConfig.name
  for (const group of navigationConfig) {
    const found = group.items.find((it) => it.to === pathname)
    if (found) {
      currentTitle = found.title
      break
    }
  }
  if (pathname === '/') currentTitle = 'داشبورد مدیریت'

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border-soft bg-background px-4 md:px-8">
      <SidebarTrigger className="-ms-1 shrink-0" />

      {/* عنوان و مسیر */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] text-grey-3">
          {siteConfig.shortName} / {currentTitle}
        </p>
        <h1 className="truncate text-base font-extrabold text-foreground md:text-lg">
          {currentTitle}
        </h1>
      </div>

      {/* ابزار جستجوی سراسری (Cmd+K) */}
      <GlobalSearchTrigger />
    </header>
  )
}
