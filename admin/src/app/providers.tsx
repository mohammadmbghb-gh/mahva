import * as React from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { DirectionProvider } from '@radix-ui/react-direction'
import { queryClient } from '@/lib/query-client'

import { TooltipProvider } from '@/components/ui/tooltip'
import ErrorBoundary from '@/components/shared/ErrorBoundary'

/* پروایدرهای سراسری: ErrorBoundary + React Query + RTL + Tooltips + Router */
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <DirectionProvider dir="rtl">
          <TooltipProvider delayDuration={200}>
            <BrowserRouter>{children}</BrowserRouter>
          </TooltipProvider>
        </DirectionProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
