import { Ic } from '@/icons'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { usePanelRouting } from '@/hooks/use-panel-routing'
import { useNavigate } from 'react-router-dom'

export default function DashboardHome() {
  const { openModal } = usePanelRouting()
  const navigate = useNavigate()

  const stats = [
    {
      title: 'کل کاربران',
      value: '۱,۴۸۲',
      change: '+۱۲٪',
      trend: 'up',
      desc: 'نسبت به ماه گذشته',
      icon: 'users' as const,
    },
    {
      title: 'تراکنش‌های موفق',
      value: '۸,۲۴۰,۰۰۰ تومان',
      change: '+۲۳.۵٪',
      trend: 'up',
      desc: 'فروش خالص این ماه',
      icon: 'sparkles' as const,
    },
    {
      title: 'آیتم‌های فعال',
      value: '۱۵۴',
      change: '+۵ مورد',
      trend: 'up',
      desc: 'در حال ارائه و سرویس',
      icon: 'grid' as const,
    },
    {
      title: 'وضعیت سرورها',
      value: '۹۹.۹٪',
      change: 'پایدار',
      trend: 'neutral',
      desc: 'پاسخگویی به موقع',
      icon: 'globe' as const,
    },
  ]

  const recentActivities = [
    {
      id: '1',
      user: 'علیرضا محمدی',
      action: 'ورود به پنل مدیریت',
      date: '۱۰ دقیقه پیش',
      status: 'success',
    },
    {
      id: '2',
      user: 'سارا رضایی',
      action: 'ویرایش آیتم "درگاه پرداخت سپهر"',
      date: '۴۵ دقیقه پیش',
      status: 'info',
    },
    {
      id: '3',
      user: 'محمد حسینی',
      action: 'ثبت کاربر جدید در سیستم',
      date: '۲ ساعت پیش',
      status: 'success',
    },
    {
      id: '4',
      user: 'مریم کمالی',
      action: 'خروج از حساب کاربری',
      date: 'دیروز ۱۸:۳۰',
      status: 'neutral',
    },
  ]

  return (
    <div className="space-y-6 pt-2">
      {/* هدر صفحهٔ خوش‌آمدگویی */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground">داشبورد مدیریت</h1>
          <p className="mt-1 text-xs text-grey-3">
            به پنل مدیریت خوش آمدید. خلاصه وضعیت سیستم و گزارش‌های سریع را در این صفحه مشاهده نمایید.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => openModal('user', 'new')} className="gap-2">
            <Ic name="plus" className="size-4" />
            کاربر جدید
          </Button>
          <Button variant="outline" onClick={() => openModal('item', 'new')} className="gap-2">
            <Ic name="plus" className="size-4" />
            آیتم جدید
          </Button>
        </div>
      </div>

      {/* کارت‌های آماری بالا */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-border-soft bg-card/60 p-5 transition-all duration-200 hover:border-primary/30"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-grey-3">{stat.title}</span>
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Ic name={stat.icon} className="size-5" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-black text-foreground">{stat.value}</div>
            <div className="mt-2 flex items-center gap-2 text-[11.5px]">
              <span className="font-semibold text-emerald-400">{stat.change}</span>
              <span className="text-grey-4">{stat.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {/* بخش پایینی: جدول فعالیت‌های اخیر + کارت‌های دسترسی سریع */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* جدول فعالیت‌های اخیر */}
        <div className="rounded-2xl border border-border-soft bg-card/50 p-5 lg:col-span-2">
          <div className="flex items-center justify-between pb-4 border-b border-border-soft">
            <h2 className="text-sm font-bold text-foreground">آخرین رویدادهای سیستم</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/users')} className="text-xs text-grey-3">
              مشاهده همه
            </Button>
          </div>

          <div className="divide-y divide-border-soft">
            {recentActivities.map((act) => (
              <div key={act.id} className="flex items-center justify-between py-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex size-8 items-center justify-center rounded-full bg-white/6 text-xs font-bold text-grey-2">
                    {act.user.charAt(0)}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-foreground">{act.user}</div>
                    <div className="text-[11px] text-grey-3 mt-0.5">{act.action}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-grey-4">{act.date}</span>
                  <Badge variant="outline" className="text-[10px] text-emerald-400 border-emerald-500/20 bg-emerald-500/10">
                    موفق
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* دسترسی‌های سریع */}
        <div className="space-y-4 rounded-2xl border border-border-soft bg-card/50 p-5">
          <h2 className="text-sm font-bold text-foreground pb-2 border-b border-border-soft">
            دسترسی‌های سریع
          </h2>
          <div className="space-y-2">
            <button
              onClick={() => navigate('/users')}
              className="flex w-full items-center justify-between rounded-xl bg-white/4 p-3 text-start transition-colors hover:bg-white/8"
            >
              <div className="flex items-center gap-2.5">
                <Ic name="users" className="size-4 text-primary" />
                <span className="text-xs font-medium text-foreground">مدیریت کاربران</span>
              </div>
              <Ic name="chevronLeft" className="size-4 text-grey-4" />
            </button>

            <button
              onClick={() => navigate('/items')}
              className="flex w-full items-center justify-between rounded-xl bg-white/4 p-3 text-start transition-colors hover:bg-white/8"
            >
              <div className="flex items-center gap-2.5">
                <Ic name="grid" className="size-4 text-primary" />
                <span className="text-xs font-medium text-foreground">آیتم‌های نمونه (CRUD)</span>
              </div>
              <Ic name="chevronLeft" className="size-4 text-grey-4" />
            </button>

            <button
              onClick={() => navigate('/settings')}
              className="flex w-full items-center justify-between rounded-xl bg-white/4 p-3 text-start transition-colors hover:bg-white/8"
            >
              <div className="flex items-center gap-2.5">
                <Ic name="settings" className="size-4 text-primary" />
                <span className="text-xs font-medium text-foreground">تنظیمات سیستم</span>
              </div>
              <Ic name="chevronLeft" className="size-4 text-grey-4" />
            </button>
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-primary mb-1">
              <Ic name="sparkles" className="size-4" />
              راهنمای قالب
            </div>
            <p className="text-[11.5px] leading-relaxed text-grey-3">
              این قالب با قابلیت باز شدن پنل جزئیات (Drawer) از چپ و مدیریت انواع مودال‌ها طراحی شده است.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
