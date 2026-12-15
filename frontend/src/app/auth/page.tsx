'use client'

import React, { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Smartphone } from 'lucide-react'
import { apiRequest, type UserProfile } from '@/lib/api'
import { useStore } from '@/context/StoreContext'
import { MahvaLogo } from '@/components/MahvaLogo'

function AuthContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextUrl = searchParams.get('next') || '/panel'
  const { setSession, showToast } = useStore()

  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [fullName, setFullName] = useState('')
  const [code, setCode] = useState('')
  const [debugCode, setDebugCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await apiRequest<{ debug_code?: string }>('accounts/otp/request/', {
        method: 'POST',
        body: { phone: phone.trim() },
      })
      setDebugCode(res.debug_code || '')
      setStep('otp')
      showToast('کد تایید آزمایشی ارسال شد.')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await apiRequest<{ access: string; user: UserProfile }>('accounts/otp/verify/', {
        method: 'POST',
        body: { phone: phone.trim(), code: code.trim(), full_name: fullName.trim() },
      })
      setSession(res.access, res.user)
      showToast('خوش آمدید!')
      router.push(nextUrl)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fillDemoCustomer = () => {
    setPhone('09123456789')
    setFullName('نرگس رضایی')
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-[var(--mahva-border)] bg-white p-6 shadow-sm space-y-5 text-xs">
        <div className="flex flex-col items-center gap-2 text-center">
          <MahvaLogo />
          <h1 className="text-lg font-black pt-1">ورود یا ثبت‌نام در مهوا</h1>
          <p className="text-[var(--mahva-muted)]">با شماره موبایل خود وارد شوید و سابقه خریدها و نوع پوست خود را مدیریت کنید</p>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-[var(--mahva-surface)] p-3 border border-[var(--mahva-border)]">
          <div>
            <div className="font-bold text-[var(--mahva-primary)]">کاربر نمونه (دارای سابقه خرید):</div>
            <div dir="ltr" className="font-mono text-[11px]">09123456789</div>
          </div>
          <button
            type="button"
            onClick={fillDemoCustomer}
            className="rounded-lg bg-white border border-[var(--mahva-border)] px-3 py-1.5 font-bold hover:border-[var(--mahva-primary)] cursor-pointer"
          >
            پر کردن خودکار
          </button>
        </div>

        {error && <div className="rounded-xl bg-red-50 p-3 text-red-600 font-semibold">{error}</div>}

        {step === 'phone' ? (
          <form onSubmit={requestOtp} className="space-y-3">
            <div className="space-y-1">
              <label className="font-bold">شماره موبایل</label>
              <div className="relative">
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09123456789"
                  dir="ltr"
                  required
                  className="h-11 w-full rounded-xl border border-[var(--mahva-border)] px-10 text-left font-mono"
                />
                <Smartphone className="size-4 text-[var(--mahva-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="font-bold">نام و نام خانوادگی (برای کاربران جدید)</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثلاً سارا محمدی"
                className="h-11 w-full rounded-xl border border-[var(--mahva-border)] px-3"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[var(--mahva-primary)] py-3 font-bold text-white hover:bg-[var(--mahva-primary-dark)] cursor-pointer"
            >
              {loading ? 'در حال ارسال...' : 'دریافت کد تایید پیامکی (تستی)'}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="space-y-3">
            {debugCode && (
              <div className="rounded-xl bg-[var(--mahva-primary-light)] p-3 text-center text-[var(--mahva-primary-dark)]">
                کد تایید شبیه‌سازی‌شده برای تست: <strong className="font-mono text-sm" dir="ltr">{debugCode}</strong>
              </div>
            )}
            <div className="space-y-1">
              <label className="font-bold">کد ۶ رقمی پیامک‌شده به {phone}</label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="------"
                dir="ltr"
                required
                className="h-11 w-full rounded-xl border border-[var(--mahva-border)] px-3 text-center font-mono text-base tracking-widest"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[var(--mahva-primary)] py-3 font-bold text-white hover:bg-[var(--mahva-primary-dark)] cursor-pointer"
            >
              {loading ? 'در حال بررسی...' : 'تایید و ورود به پنل کاربری'}
            </button>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="w-full py-2 text-[var(--mahva-muted)] hover:underline cursor-pointer"
            >
              ویرایش شماره موبایل
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs">در حال بارگذاری...</div>}>
      <AuthContent />
    </Suspense>
  )
}
