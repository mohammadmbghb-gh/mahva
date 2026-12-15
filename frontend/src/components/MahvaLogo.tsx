import React from 'react'

export function MahvaLogo({ white = false }: { white?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width="38"
        height="38"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="12"
          fill={white ? '#FFFFFF' : 'var(--mahva-primary)'}
        />
        <path
          d="M20 9C15.8 14.2 13.5 18.6 13.5 22.8C13.5 26.6 16.4 29.5 20 29.5C23.6 29.5 26.5 26.6 26.5 22.8C26.5 18.6 24.2 14.2 20 9Z"
          fill={white ? 'var(--mahva-primary)' : '#F6F8F5'}
          fillOpacity="0.95"
        />
        <circle
          cx="20"
          cy="22.5"
          r="3.2"
          fill="var(--mahva-accent)"
        />
      </svg>
      <div className="leading-tight">
        <div className={`text-lg font-black tracking-tight ${white ? 'text-white' : 'text-[var(--mahva-primary)]'}`}>
          مَهوا
        </div>
        <div className={`text-[10px] font-medium ${white ? 'text-white/80' : 'text-[var(--mahva-muted)]'}`}>
          زیبایی و مراقبت پوست
        </div>
      </div>
    </div>
  )
}
