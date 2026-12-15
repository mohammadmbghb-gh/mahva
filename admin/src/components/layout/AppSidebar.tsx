import { NavLink, useLocation } from 'react-router-dom'
import { Ic, type IconName } from '@/icons'
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarSeparator,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
} from '@/components/ui/sidebar'
import { useAuth, useLogout } from '@/features/auth/use-auth'
import { navigationConfig } from '@/config/navigation'
import { siteConfig } from '@/config/site'

type NavItemProps = {
  to?: string
  icon: IconName
  label: string
  badge?: string
  soon?: boolean
}

function Tail({ badge, soon }: Pick<NavItemProps, 'badge' | 'soon'>) {
  if (soon) {
    return (
      <span className="ms-auto rounded-full bg-white/8 px-2 py-0.5 text-[10px] text-grey-3">
        به‌زودی
      </span>
    )
  }
  if (badge) return <SidebarMenuBadge>{badge}</SidebarMenuBadge>
  return null
}

function NavItem({ to, icon, label, badge, soon }: NavItemProps) {
  const { pathname } = useLocation()
  const isActive = to ? (to === '/' ? pathname === '/' : pathname.startsWith(to)) : false
  const inner = (
    <>
      <Ic name={icon} />
      <span className="truncate">{label}</span>
      <Tail badge={badge} soon={soon} />
    </>
  )

  return (
    <SidebarMenuItem>
      {to ? (
        <SidebarMenuButton asChild isActive={isActive} tooltip={label}>
          <NavLink to={to}>{inner}</NavLink>
        </SidebarMenuButton>
      ) : (
        <SidebarMenuButton tooltip={label} className={soon ? 'opacity-55' : undefined}>
          {inner}
        </SidebarMenuButton>
      )}
    </SidebarMenuItem>
  )
}

function SidebarUserFooter() {
  const { user } = useAuth()
  const logout = useLogout()

  const firstLetter = user?.name?.[0] ?? user?.email?.[0]?.toUpperCase() ?? 'م'

  return (
    <SidebarFooter>
      <SidebarSeparator className="mb-1" />
      <div className="flex items-center gap-2.5 px-2 py-1">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
          {firstLetter}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-semibold text-grey-1">
            {user?.name?.trim() || 'مدیر سیستم'}
          </div>
          <div dir="ltr" className="truncate text-start text-[10px] text-grey-3">
            {user?.email ?? 'admin@example.com'}
          </div>
        </div>
      </div>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip="خروج"
            onClick={logout}
            className="text-grey-2 hover:bg-rose-500/10 hover:text-rose-400"
          >
            <Ic name="logout" />
            <span className="truncate">خروج از سیستم</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  )
}

export default function AppSidebar() {
  return (
    <Sidebar side="right" collapsible="offcanvas">
      <SidebarHeader className="pt-[6px] pb-[6px]">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="flex size-[40px] items-center justify-center rounded-xl bg-primary text-white shadow-md">
            <Ic name="sparkles" className="size-6" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold leading-tight text-foreground">
              {siteConfig.name}
            </div>
            <div className="truncate text-[10px] text-grey-3 mt-0.5">
              {siteConfig.description}
            </div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarSeparator />

      <SidebarContent className="no-scrollbar px-1">
        {navigationConfig.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => (
                <NavItem
                  key={item.title}
                  to={item.to}
                  icon={item.icon}
                  label={item.title}
                  badge={item.badge}
                  soon={item.soon}
                />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarUserFooter />
    </Sidebar>
  )
}
