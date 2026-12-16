import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { siteConfig } from '@/config/site'
import { changeAdminPassword } from '@/services/mahva-admin-api'

export default function SettingsPage() {
  const [siteName, setSiteName] = useState(siteConfig.name)
  const [supportEmail, setSupportEmail] = useState('support@mahva.ir')
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [browserAlerts, setBrowserAlerts] = useState(false)
  const [saved, setSaved] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwdValidationError, setPwdValidationError] = useState<string | null>(null)
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null)

  const pwdMut = useMutation({
    mutationFn: () => changeAdminPassword({ current_password: currentPassword, new_password: newPassword }),
    onSuccess: (res) => {
      setPwdValidationError(null)
      setPwdSuccess(res.detail || 'رمز عبور با موفقیت تغییر یافت.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    },
    onError: (err: Error) => {
      setPwdSuccess(null)
      setPwdValidationError(err.message || 'تغییر رمز عبور ناموفق بود.')
    },
  })

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setPwdSuccess(null)
    if (!currentPassword || !newPassword) {
      setPwdValidationError('رمز عبور فعلی و جدید را وارد کنید.')
      return
    }
    if (newPassword.length < 8) {
      setPwdValidationError('رمز عبور جدید باید حداقل ۸ کاراکتر باشد.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPwdValidationError('رمز عبور جدید و تکرار آن یکسان نیستند.')
      return
    }
    setPwdValidationError(null)
    pwdMut.mutate()
  }

  return (
    <div className="space-y-6 pt-2 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-foreground">تنظیمات سیستم</h1>
        <p className="mt-0.5 text-xs text-grey-3">
          مدیریت پیکربندی‌های کلی داشبورد، اعلان‌ها و امنیت حساب کاربری
        </p>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="general">تنظیمات عمومی</TabsTrigger>
          <TabsTrigger value="notifications">اعلان‌ها</TabsTrigger>
          <TabsTrigger value="security">امنیت</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-5 space-y-5">
          <form onSubmit={handleSaveGeneral} className="rounded-2xl border border-border-soft bg-card/40 p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground pb-2 border-b border-border-soft">
              مشخصات پنل
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-grey-2">نام پنل / برند</label>
              <Input
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="عنوان داشبورد"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-grey-2">ایمیل پشتیبانی</label>
              <Input
                dir="ltr"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                placeholder="support@mahva.ir"
              />
            </div>

            <div className="pt-2">
              <Button type="submit">
                {saved ? 'ذخیره شد ✓' : 'ذخیره تنظیمات'}
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="notifications" className="mt-5 space-y-5">
          <div className="rounded-2xl border border-border-soft bg-card/40 p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground pb-2 border-b border-border-soft">
              تنظیمات اطلاع‌رسانی
            </h2>

            <div className="flex items-center justify-between py-2">
              <div>
                <div className="text-xs font-semibold text-foreground">ارسال اعلان ایمیلی</div>
                <div className="text-[11px] text-grey-3 mt-0.5">دریافت گزارش‌های هفتگی و رویدادهای مهم از طریق ایمیل</div>
              </div>
              <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <div className="text-xs font-semibold text-foreground">اعلان‌های مرورگر (Push)</div>
                <div className="text-[11px] text-grey-3 mt-0.5">نمایش نوتیفیکیشن هنگام ثبت رویداد جدید</div>
              </div>
              <Switch checked={browserAlerts} onCheckedChange={setBrowserAlerts} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security" className="mt-5 space-y-5">
          <form onSubmit={handlePasswordSubmit} className="rounded-2xl border border-border-soft bg-card/40 p-5 space-y-4">
            <h2 className="text-sm font-bold text-foreground pb-2 border-b border-border-soft">
              تغییر رمز عبور
            </h2>

            {pwdValidationError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
                {pwdValidationError}
              </div>
            )}

            {pwdSuccess && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
                {pwdSuccess}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-grey-2">رمز عبور فعلی</label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-grey-2">رمز عبور جدید</label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-grey-2">تکرار رمز عبور جدید</label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                required
              />
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={pwdMut.isPending}>
                {pwdMut.isPending ? 'در حال بروزرسانی...' : 'بروزرسانی رمز عبور'}
              </Button>
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  )
}
