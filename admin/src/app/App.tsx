import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import AppSidebar from '@/components/layout/AppSidebar'
import Topbar from '@/components/layout/Topbar'
import PanelSlot from '@/components/layout/PanelSlot'
import GlobalSearchDialog from '@/features/global-search/GlobalSearchDialog'
import AppRouter from '@/app/router'
import { cn } from '@/lib/utils'
import { usePanelRouting } from '@/hooks/use-panel-routing'
import { useAuth } from '@/features/auth/use-auth'

/*
 * شل اصلی داشبورد (دولایه و راست‌چین RTL):
 *
 *   AppSidebar (راست) │ SidebarInset (Topbar + main) │ PanelSlot (چپ)
 *
 * ستون راست: نویگیشن و منوها
 * وسط: هدر بالا و صفحات متغیر
 * ستون چپ: پنل کشویی بازشونده جهت نمایش جزئیات هر آیتم بدون ترک صفحه
 */
export default function App() {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <AppRouter />
  }

  return <AuthenticatedShell />
}

function AuthenticatedShell() {
  const { isPanelOpen } = usePanelRouting()

  return (
    <>
      <SidebarProvider className="min-h-0">
        <AppSidebar />

        <SidebarInset className="min-w-0">
          <Topbar />
          <main
            className={cn(
              'min-w-0 flex-1 overflow-y-auto px-4 pb-10 md:px-8',
              isPanelOpen && 'no-scrollbar',
            )}
          >
            <AppRouter />
          </main>
        </SidebarInset>

        <PanelSlot />
      </SidebarProvider>

      {/* ابزار جستجوی سراسری (Ctrl+K) */}
      <GlobalSearchDialog />
    </>
  )
}
