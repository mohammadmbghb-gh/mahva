import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Ic } from '@/icons'
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from '@/components/ui/command'
import { useGlobalSearchStore } from '@/stores/global-search'
import { navigationConfig } from '@/config/navigation'
import { usePanelRouting } from '@/hooks/use-panel-routing'
import { useLogout } from '@/features/auth/use-auth'

export default function GlobalSearchDialog() {
  const { open, setOpen } = useGlobalSearchStore()
  const navigate = useNavigate()
  const { openModal } = usePanelRouting()
  const logout = useLogout()

  // میانبر صفحه‌کلید Cmd+K یا Ctrl+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(!open)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [open, setOpen])

  const runAction = (fn: () => void) => {
    setOpen(false)
    fn()
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="جستجوی صفحات، عملیات‌ها یا فرمان‌ها... (Ctrl+K)" />
      <CommandList className="max-h-[350px] overflow-y-auto p-2">
        <CommandEmpty className="py-6 text-center text-xs text-grey-3">
          هیچ نتیجه‌ای یافت نشد.
        </CommandEmpty>

        {/* گروه‌های نویگیشن */}
        {navigationConfig.map((group) => (
          <CommandGroup key={group.title} heading={group.title}>
            {group.items.map((item) => (
              <CommandItem
                key={item.title}
                onSelect={() => {
                  if (item.to) {
                    runAction(() => navigate(item.to!))
                  }
                }}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs"
              >
                <Ic name={item.icon} className="size-4 text-grey-3" />
                <span>{item.title}</span>
                {item.badge && (
                  <span className="ms-auto text-[10px] text-primary">{item.badge}</span>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}

        <CommandSeparator className="my-2" />

        {/* اکشن‌های سریع */}
        <CommandGroup heading="عملیات سریع">
          <CommandItem
            onSelect={() => runAction(() => openModal('user', 'new'))}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs"
          >
            <Ic name="plus" className="size-4 text-primary" />
            <span>افزودن کاربر جدید</span>
          </CommandItem>

          <CommandItem
            onSelect={() => runAction(() => openModal('item', 'new'))}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs"
          >
            <Ic name="plus" className="size-4 text-primary" />
            <span>افزودن آیتم جدید</span>
          </CommandItem>

          <CommandItem
            onSelect={() => runAction(() => logout())}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-rose-400"
          >
            <Ic name="logout" className="size-4 text-rose-400" />
            <span>خروج از حساب کاربری</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
