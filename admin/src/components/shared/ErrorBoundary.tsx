import React from 'react'
import { Button } from '@/components/ui/button'

interface State {
  hasError: boolean
  message: string
}

export default class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'خطای غیرمنتظره در رابط کاربری رخ داد.' }
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="flex min-h-svh items-center justify-center bg-background p-6" dir="rtl">
        <div className="max-w-md w-full rounded-2xl border border-red-500/30 bg-card p-6 text-center space-y-4 shadow-xl">
          <h1 className="text-lg font-black text-foreground">خطایی در پنل مدیریت رخ داد</h1>
          <p className="text-xs text-grey-3 leading-relaxed">{this.state.message}</p>
          <div className="flex items-center justify-center gap-2">
            <Button onClick={() => window.location.reload()}>بارگذاری مجدد صفحه</Button>
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem('dashboard-auth')
                window.location.href = '/login'
              }}
            >
              بازگشت به صفحه ورود
            </Button>
          </div>
        </div>
      </div>
    )
  }
}
