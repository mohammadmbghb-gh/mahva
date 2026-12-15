import { useEffect, useState, type CSSProperties } from 'react'
import { useIsPanelOverlay } from '@/hooks/use-mobile'
import { usePanelRouting } from '@/hooks/use-panel-routing'
import { useGlobalSearchStore } from '@/stores/global-search'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Sidebar, SidebarContext, useSidebar } from '@/components/ui/sidebar'
import UserDetailPanel from '@/features/panels/UserDetailPanel'
import SampleDetailPanel from '@/features/panels/SampleDetailPanel'
import FilterDrawer from '@/features/filters/FilterDrawer'

/*
 * شل سمت چپ (RTL): پنل کشویی جزئیات رکوردها / دراور فیلترها (قرینهٔ AppSidebar).
 *
 * دسکتاپ ≥1280px → Sidebar تمام‌ارتفاع offcanvas از چپ اسلاید می‌کند بدون اینکه محتوای وسط فشرده شود.
 * زیر 1280px → Sheet استاندارد به صورت Modal Drawer از چپ باز می‌شود.
 */
export default function PanelSlot() {
  const isOverlay = useIsPanelOverlay()
  const sidebar = useSidebar()
  const { activePanel, drawerParam, closePanel, closeDrawer, isPanelOpen } = usePanelRouting()

  const onClose = drawerParam ? closeDrawer : closePanel

  const [activeState, setActiveState] = useState<{ type: string; id?: string } | null>(activePanel)
  useEffect(() => {
    if (activePanel) {
      const frame = requestAnimationFrame(() => setActiveState(activePanel))
      return () => cancelAnimationFrame(frame)
    }
  }, [activePanel])

  /* رندر پنل مورد نظر بر اساس نوع موجود در URL */
  const renderPanel = (type: string, id?: string) => {
    switch (type) {
      case 'user':
        return <UserDetailPanel id={id} onClose={closePanel} />
      case 'item':
        return <SampleDetailPanel id={id} onClose={closePanel} />
      case 'filters':
        return <FilterDrawer onClose={closeDrawer} />
      default:
        return (
          <div className="flex h-full flex-col p-5">
            <div className="flex items-center justify-between border-b pb-3">
              <span className="font-bold">پنل جزئیات</span>
              <button onClick={closePanel} className="text-sm text-grey-3">بستن</button>
            </div>
            <div className="flex flex-1 items-center justify-center text-sm text-grey-3">
              پنل ناشناخته ({type})
            </div>
          </div>
        )
    }
  }

  const [mounted, setMounted] = useState(isPanelOpen)
  useEffect(() => {
    if (isPanelOpen) {
      const frame = requestAnimationFrame(() => setMounted(true))
      return () => cancelAnimationFrame(frame)
    }
    const t = setTimeout(() => setMounted(false), 250)
    return () => clearTimeout(t)
  }, [isPanelOpen])

  // بستن با کلید Escape
  useEffect(() => {
    if (!isPanelOpen) return
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (useGlobalSearchStore.getState().open) return
      onClose()
    }
    window.addEventListener('keydown', handleEsc, true)
    return () => window.removeEventListener('keydown', handleEsc, true)
  }, [isPanelOpen, onClose])

  const shouldRender = isPanelOpen || mounted
  const current = isPanelOpen ? (activePanel || (drawerParam ? { type: 'filters' } : null)) : activeState
  const content = shouldRender && current ? renderPanel(current.type, current.id) : null

  /* ── در ابعاد کوچک (<1280px): نمایش به صورت Sheet کشویی ── */
  if (isOverlay) {
    if (!shouldRender) return null
    return (
      <Sheet open={isPanelOpen} onOpenChange={(o) => !o && onClose()}>
        <SheetContent
          side="left"
          className="w-[min(88vw,var(--panel-width))] max-w-none border-border-soft bg-[#26272c] p-0 [&>button]:hidden"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>پنل جزئیات</SheetTitle>
            <SheetDescription>مشاهده اطلاعات تکمیلی</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">
            {content}
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  /* ── دسکتاپ (≥1280px): استفاده از شل کناری مستقل Sidebar ── */
  const panelContext = {
    ...sidebar,
    isMobile: false,
    open: isPanelOpen,
    state: isPanelOpen ? 'expanded' : 'collapsed',
  } as typeof sidebar

  return (
    <SidebarContext.Provider value={panelContext}>
      <div
        className="contents"
        style={{ '--sidebar-width': 'var(--panel-width)', '--sidebar': '#26272c' } as CSSProperties}
      >
        <Sidebar side="left" collapsible="offcanvas">
          {content}
        </Sidebar>
      </div>
    </SidebarContext.Provider>
  )
}
