import * as React from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { DirectionProvider } from '@radix-ui/react-direction'
import { queryClient } from '@/lib/query-client'

import { TooltipProvider } from '@/components/ui/tooltip'

/* پروایدرهای سراسری: React Query + RTL + Tooltips + Router */
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <DirectionProvider dir="rtl">
        <TooltipProvider delayDuration={200}>
          <BrowserRouter>{children}</BrowserRouter>
        </TooltipProvider>
      </DirectionProvider>
    </QueryClientProvider>
  )
}
