import { useState } from 'react'
import { Ic, type IconName } from '@/icons'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog'
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip'
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/popover'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Avatar } from '@/components/ui/avatar'
import { usePanelRouting } from '@/hooks/use-panel-routing'

export default function ComponentsShowcase() {
  const { openPanel, openModal } = usePanelRouting()

  // State examples for interactive controls
  const [switchVal, setSwitchVal] = useState(true)
  const [checkboxVal, setCheckboxVal] = useState(true)
  const [sliderVal, setSliderVal] = useState([45])
  const [selectVal, setSelectVal] = useState('react')
  const [copiedToken, setCopiedToken] = useState<string | null>(null)

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedToken(text)
    setTimeout(() => setCopiedToken(null), 2000)
  }

  const colorTokens = [
    { name: '--primary', label: 'رنگ اصلی (Primary)', color: 'bg-primary', text: 'text-primary-foreground', hex: '#6366f1' },
    { name: '--background', label: 'پس‌زمینه (Background)', color: 'bg-background', text: 'text-foreground', hex: '#18191d' },
    { name: '--card', label: 'کارت‌ها (Card)', color: 'bg-card', text: 'text-card-foreground', hex: '#22252c' },
    { name: '--popover', label: 'پاپ‌اور و منو (Popover)', color: 'bg-popover', text: 'text-popover-foreground', hex: '#1e2128' },
    { name: '--secondary', label: 'ثانویه (Secondary)', color: 'bg-secondary', text: 'text-secondary-foreground', hex: '#2c303b' },
    { name: '--destructive', label: 'خطا و حذف (Destructive)', color: 'bg-destructive', text: 'text-white', hex: '#ef4444' },
    { name: '--muted', label: 'خاموش (Muted)', color: 'bg-muted', text: 'text-muted-foreground', hex: '#22252c' },
    { name: '--border', label: 'حاشیه (Border)', color: 'border-2 border-white/25 bg-card/40', text: 'text-foreground', hex: 'rgba(255,255,255,0.12)' },
  ]

  const availableIcons: IconName[] = [
    'home', 'users', 'grid', 'chart', 'settings', 'shield', 'folder',
    'search', 'bell', 'pencil', 'trash', 'plus', 'check', 'x', 'filter',
    'globe', 'upload', 'download', 'refresh', 'link', 'alert', 'clock',
    'sparkles', 'eye', 'eyeOff', 'logout', 'history', 'file', 'external',
  ]

  return (
    <div className="space-y-8 pt-2 pb-16 max-w-6xl">
      {/* هدر بخش ویترین */}
      <div className="flex flex-col gap-2 border-b border-border-soft pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary mb-2">
            <Ic name="sparkles" className="size-3.5" /> دیزاین‌سیستم و کاتالوگ کامپوننت‌ها
          </div>
          <h1 className="text-2xl font-black text-foreground">راهنمای استفاده از کامپوننت‌های داشبورد</h1>
          <p className="mt-1 text-xs text-grey-3 max-w-2xl leading-relaxed">
            این صفحه برای برنامه‌نویسان و طراحان پروژه آماده شده تا نحوه استفاده از کامپوننت‌های شادسن، پالت رنگی، دیالوگ‌ها، مودال‌ها و آیکون‌ها را به‌صورت زنده مشاهده و کپی کنند.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => openModal('user', 'new')}
            className="gap-1.5 text-xs"
          >
            <Ic name="plus" className="size-3.5" /> تست مودال فرم
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => openPanel('user', '1')}
            className="gap-1.5 text-xs"
          >
            <Ic name="eye" className="size-3.5" /> تست پنل کشویی چپ
          </Button>
        </div>
      </div>

      <Tabs defaultValue="tokens" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 max-w-2xl">
          <TabsTrigger value="tokens">رنگ‌ها و تم</TabsTrigger>
          <TabsTrigger value="buttons">دکمه و نشان</TabsTrigger>
          <TabsTrigger value="forms">فرم و ورودی‌ها</TabsTrigger>
          <TabsTrigger value="overlays">مودال و منوها</TabsTrigger>
          <TabsTrigger value="data">ساختار و آیکون‌ها</TabsTrigger>
        </TabsList>

        {/* ─── تب ۱: پالت رنگی و متغیرهای تم ─── */}
        <TabsContent value="tokens" className="mt-6 space-y-6">
          <div className="rounded-2xl border border-border-soft bg-card/40 p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-foreground">پالت توکن‌های طراحی (Design Tokens)</h2>
              <p className="text-xs text-grey-3 mt-0.5">
                تمام استایل‌های این پروژه بر اساس متغیرهای استاندارد CSS در فایل <code className="font-mono text-primary text-xs">src/index.css</code> تعریف شده‌اند.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {colorTokens.map((token) => (
                <div
                  key={token.name}
                  onClick={() => copyToClipboard(`var(${token.name})`)}
                  className="group relative flex flex-col justify-between rounded-xl border border-border-soft bg-card/60 p-3.5 cursor-pointer transition-all hover:border-primary/50"
                >
                  <div className="flex items-center justify-between">
                    <div className={`size-8 rounded-lg shadow-inner ${token.color}`} />
                    <span className="text-[11px] font-mono text-grey-4 group-hover:text-primary">
                      {copiedToken === `var(${token.name})` ? 'کپی شد! ✓' : 'کپی'}
                    </span>
                  </div>
                  <div className="mt-4">
                    <div className="text-xs font-bold text-foreground">{token.label}</div>
                    <div dir="ltr" className="text-[11px] font-mono text-grey-3 text-start mt-0.5">
                      {token.name}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 text-xs space-y-2">
              <span className="font-bold text-primary block">💡 چطور رنگ برند پروژه جدید را عوض کنیم؟</span>
              <p className="text-grey-3 leading-relaxed">
                فایل <code className="font-mono text-foreground bg-white/6 px-1.5 py-0.5 rounded">src/index.css</code> را باز کنید و در بلوک <code className="font-mono">:root</code>، مقدار <code className="font-mono">--primary</code> را با کد رنگ دلخواهتان جایگزین کنید (مثلاً آبی، سبز، نارنجی یا بنفش). کل دکمه‌ها، فوکوس‌ها، نشان‌ها و منوها خودکار تغییر رنگ می‌دهند!
              </p>
            </div>
          </div>
        </TabsContent>

        {/* ─── تب ۲: دکمه‌ها و نشان‌ها ─── */}
        <TabsContent value="buttons" className="mt-6 space-y-6">
          {/* انواع دکمه‌ها */}
          <div className="rounded-2xl border border-border-soft bg-card/40 p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-foreground">دکمه‌ها (Button Component)</h2>
              <p className="text-xs text-grey-3 mt-0.5">انواع و اندازه‌های مختلف دکمه در تمپلیت</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button>پیش‌فرض (Primary)</Button>
              <Button variant="secondary">ثانویه (Secondary)</Button>
              <Button variant="outline">حاشیه‌دار (Outline)</Button>
              <Button variant="ghost">شفاف (Ghost)</Button>
              <Button variant="destructive">حذف و اخطار (Destructive)</Button>
              <Button variant="white">دکمه روشن (White)</Button>
              <Button disabled>غیرفعال (Disabled)</Button>
            </div>

            <Separator />

            <div>
              <span className="text-xs font-semibold text-grey-3 block mb-3">اندازه‌ها (Sizes) و همراه با آیکون:</span>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">کوچک (sm)</Button>
                <Button size="default">متوسط (default)</Button>
                <Button size="lg">بزرگ (lg)</Button>
                <Button className="gap-2">
                  <Ic name="plus" className="size-4" /> با آیکون
                </Button>
                <Button variant="outline" size="icon" title="جستجو">
                  <Ic name="search" className="size-4" />
                </Button>
                <Button variant="ghost" size="icon" title="تنظیمات">
                  <Ic name="settings" className="size-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* نشان‌ها (Badges) */}
          <div className="rounded-2xl border border-border-soft bg-card/40 p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-foreground">نشان‌ها (Badge Component)</h2>
              <p className="text-xs text-grey-3 mt-0.5">برای نمایش وضعیت‌ها، تگ‌ها و شمارنده‌ها</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Badge>پیش‌فرض</Badge>
              <Badge variant="secondary">ثانویه</Badge>
              <Badge variant="outline">حاشیه‌دار</Badge>
              <Badge variant="success">موفق / فعال</Badge>
              <Badge variant="destructive">رد شده / غیرفعال</Badge>
              <Badge variant="count">۱۲</Badge>
            </div>
          </div>
        </TabsContent>

        {/* ─── تب ۳: فرم‌ها و فیلدها ─── */}
        <TabsContent value="forms" className="mt-6 space-y-6">
          <div className="rounded-2xl border border-border-soft bg-card/40 p-6 space-y-6">
            <div>
              <h2 className="text-base font-bold text-foreground">فیلدهای ورودی فرم (Form Controls)</h2>
              <p className="text-xs text-grey-3 mt-0.5">ورودی‌های تک‌خطی، چندخطی، چک‌باکس، سلکت و اسلایدر</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">اینپوت متنی ساده</label>
                <Input placeholder="نام و نام خانوادگی را وارد کنید..." />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">اینپوت انگلیسی / LTR (ایمیل یا شماره)</label>
                <Input dir="ltr" type="email" placeholder="example@domain.com" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">منوی انتخابی (Select)</label>
                <Select value={selectVal} onValueChange={setSelectVal}>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب گزینه" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="react">ری‌اکت (React 19)</SelectItem>
                    <SelectItem value="vue">ویو (Vue.js)</SelectItem>
                    <SelectItem value="tailwind">تیلویند (Tailwind 4)</SelectItem>
                    <SelectItem value="node">نود جی‌اس (Node.js)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-grey-2">اسلایدر (Slider): {sliderVal[0]}٪</label>
                <div className="pt-2">
                  <Slider value={sliderVal} onValueChange={setSliderVal} max={100} step={1} />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-grey-2">توضیحات متنی (Textarea)</label>
              <Textarea placeholder="یادداشت یا توضیحات طولانی خود را بنویسید..." rows={3} />
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl bg-white/4 p-3.5">
                <div>
                  <span className="text-xs font-semibold text-foreground block">سوئیچ وضعیت (Switch)</span>
                  <span className="text-[11px] text-grey-3">روشن / خاموش بودن تنظیمات</span>
                </div>
                <Switch checked={switchVal} onCheckedChange={setSwitchVal} />
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-white/4 p-3.5">
                <Checkbox
                  id="chk-terms"
                  checked={checkboxVal}
                  onCheckedChange={(c) => setCheckboxVal(Boolean(c))}
                />
                <label htmlFor="chk-terms" className="text-xs text-foreground cursor-pointer select-none">
                  پذیرش قوانین و شرایط استفاده (Checkbox)
                </label>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ─── تب ۴: مودال‌ها و منوها ─── */}
        <TabsContent value="overlays" className="mt-6 space-y-6">
          <div className="rounded-2xl border border-border-soft bg-card/40 p-6 space-y-6">
            <div>
              <h2 className="text-base font-bold text-foreground">لایه‌های شناور و دیالوگ‌ها (Overlays & Modals)</h2>
              <p className="text-xs text-grey-3 mt-0.5">مودال، دیالوگ تایید، منوی کشویی، دراور و تولتیپ</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* ۱. Dialog استاندارد */}
              <div className="rounded-xl border border-border-soft bg-card/60 p-4 space-y-3">
                <div className="text-xs font-bold text-foreground">دیالوگ استاندارد (Dialog)</div>
                <p className="text-[11px] text-grey-3">مناسب فرم‌ها و جزئیات با کنترل کامل.</p>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="w-full">
                      باز کردن دیالوگ
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                      <DialogTitle>نمونه دیالوگ</DialogTitle>
                      <DialogDescription>این یک دیالوگ ماژولار مبتنی بر Radix است.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-3">
                      <Input placeholder="نام مورد نظر..." />
                      <Input placeholder="توضیحات..." />
                    </div>
                    <DialogFooter>
                      <Button>تایید و ثبت</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              {/* ۲. AlertDialog تایید حساس */}
              <div className="rounded-xl border border-border-soft bg-card/60 p-4 space-y-3">
                <div className="text-xs font-bold text-foreground">تأییدیه حساس (AlertDialog)</div>
                <p className="text-[11px] text-grey-3">برای عملیات حذف یا تغییرات غیرقابل بازگشت.</p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" className="w-full">
                      تست دیالوگ حذف
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="sm:max-w-[400px]">
                    <AlertDialogHeader>
                      <AlertDialogTitle>آیا مطمئن هستید؟</AlertDialogTitle>
                      <AlertDialogDescription>این عملیات قابل بازگشت نخواهد بود.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-4 gap-2">
                      <AlertDialogAction asChild>
                        <Button variant="destructive">بله، حذف کن</Button>
                      </AlertDialogAction>
                      <AlertDialogCancel asChild>
                        <Button variant="outline">انصراف</Button>
                      </AlertDialogCancel>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>

              {/* ۳. Sheet کشویی */}
              <div className="rounded-xl border border-border-soft bg-card/60 p-4 space-y-3">
                <div className="text-xs font-bold text-foreground">دراور کشویی (Sheet)</div>
                <p className="text-[11px] text-grey-3">باز شدن کشویی از چپ یا راست صفحه.</p>
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="secondary" size="sm" className="w-full">
                      باز کردن Sheet
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="p-6">
                    <SheetHeader>
                      <SheetTitle>پنل کشویی Sheet</SheetTitle>
                      <SheetDescription>محتوای جانبی یا تنظیمات سریع در این بخش نمایش می‌یابد.</SheetDescription>
                    </SheetHeader>
                    <div className="py-6 text-xs text-grey-2">
                      این کامپوننت با ترنزیشن نرم باز می‌شود و برای موبایل و دسکتاپ عالی است.
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>

            <Separator />

            {/* منوهای کشویی، پاپ‌اور و تولتیپ */}
            <div className="flex flex-wrap items-center gap-4">
              {/* Dropdown Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Ic name="dots" className="size-4" /> منوی آبشاری (Dropdown)
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>عملیات‌های کاربر</DropdownMenuLabel>
                  <DropdownMenuItem className="gap-2">
                    <Ic name="pencil" className="size-3.5" /> ویرایش رکورد
                  </DropdownMenuItem>
                  <DropdownMenuItem className="gap-2">
                    <Ic name="eye" className="size-3.5" /> مشاهده در پنل
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="gap-2 text-rose-400">
                    <Ic name="trash" className="size-3.5" /> حذف آیتم
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Popover */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="secondary" className="gap-2">
                    <Ic name="filter" className="size-4" /> پاپ‌اور (Popover)
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-4 text-xs space-y-2">
                  <span className="font-bold text-foreground block">اطلاعات سریع</span>
                  <p className="text-grey-3 leading-relaxed">
                    پاپ‌اور می‌تواند هر کامپوننت یا فرم کوچکی را در خود جای دهد.
                  </p>
                </PopoverContent>
              </Popover>

              {/* Tooltip */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="border border-border-soft">
                    <Ic name="bell" className="size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <span>اعلان‌های جدید سیستم</span>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </TabsContent>

        {/* ─── تب ۵: ساختار و آیکون‌ها ─── */}
        <TabsContent value="data" className="mt-6 space-y-6">
          {/* آکاردئون */}
          <div className="rounded-2xl border border-border-soft bg-card/40 p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-foreground">آکاردئون (Accordion)</h2>
              <p className="text-xs text-grey-3 mt-0.5">بخش‌های جمع‌شونده برای سوالات متداول یا تنظیمات فشرده</p>
            </div>

            <Accordion type="single" collapsible defaultValue="item-1">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-xs font-semibold">
                  چگونه یک صفحه جدید در داشبورد پیاده‌سازی کنم؟
                </AccordionTrigger>
                <AccordionContent className="text-xs text-grey-3 leading-relaxed">
                  کافی است کامپوننت صفحه خود را در پوشه <code className="text-primary font-mono">src/features/</code> ایجاد کنید و مسیر آن را در <code className="text-primary font-mono">src/app/router.tsx</code> رجیستر کنید.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2">
                <AccordionTrigger className="text-xs font-semibold">
                  آیا برای مودال‌ها نیاز به استیت‌های محلی جداگانه دارم؟
                </AccordionTrigger>
                <AccordionContent className="text-xs text-grey-3 leading-relaxed">
                  خیر! با استفاده از هوک <code className="text-primary font-mono">usePanelRouting</code> می‌توانید تنها با فراخوانی <code className="text-primary font-mono">openModal('name', id)</code> مودال‌ها را از هر کجای برنامه با URL مدیریت کنید.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          {/* اسکلتون لودینگ و آواتار */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border-soft bg-card/40 p-6 space-y-3">
              <h3 className="text-xs font-bold text-foreground">اسکلتون بارگذاری (Skeleton)</h3>
              <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            </div>

            <div className="rounded-2xl border border-border-soft bg-card/40 p-6 space-y-3">
              <h3 className="text-xs font-bold text-foreground">آواتارها (Avatar)</h3>
              <div className="flex items-center gap-3">
                <Avatar letter="ع" className="size-10 bg-primary text-sm font-bold" />
                <Avatar letter="س" className="size-10 bg-emerald-600 text-sm font-bold" />
                <Avatar letter="م" className="size-10 bg-amber-600 text-sm font-bold" />
              </div>
            </div>
          </div>

          {/* ویترین آیکون‌های SVG توکار */}
          <div className="rounded-2xl border border-border-soft bg-card/40 p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-foreground">آیکون‌های توکار سیستم (Built-in SVG Icons)</h2>
              <p className="text-xs text-grey-3 mt-0.5">
                استفاده سریع با کامپوننت سبک: <code className="font-mono text-primary text-xs">&lt;Ic name="..." /&gt;</code>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 md:grid-cols-8">
              {availableIcons.map((ic) => (
                <div
                  key={ic}
                  onClick={() => copyToClipboard(`<Ic name="${ic}" className="size-4" />`)}
                  title="کلیک برای کپی تگ"
                  className="flex flex-col items-center justify-center rounded-xl border border-border-soft bg-card/60 p-3 cursor-pointer transition-colors hover:border-primary/40 hover:bg-white/6 group"
                >
                  <Ic name={ic} className="size-5 text-grey-2 group-hover:text-primary transition-colors" />
                  <span className="mt-2 truncate text-[10.5px] font-mono text-grey-4 group-hover:text-foreground">
                    {ic}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
