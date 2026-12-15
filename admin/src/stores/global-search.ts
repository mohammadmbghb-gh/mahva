import { create } from 'zustand'

/* ──────────────────────────────────────────────────────────────────────────
 * وضعیت Dialog جستجوی سراسری — مستقل از Topbar تا از App.tsx هم
 * (برای Ctrl+K / Cmd+K) قابل کنترل باشد.
 * ────────────────────────────────────────────────────────────────────────── */

interface GlobalSearchState {
  open: boolean
  /** درخواست شروع خودکار ضبط صدا هنگام باز شدن (از میکروفونِ تاپ‌بار). */
  startVoice: boolean
  setOpen: (open: boolean) => void
  toggle: () => void
  /** باز کردن Dialog همراه با شروع فوری جستجوی صوتی. */
  openWithVoice: () => void
  /** مصرف‌شدن نیتِ شروع صوتی (پس از استارت در Dialog). */
  clearStartVoice: () => void
}

export const useGlobalSearchStore = create<GlobalSearchState>((set) => ({
  open: false,
  startVoice: false,
  setOpen: (open) => set(open ? { open } : { open: false, startVoice: false }),
  toggle: () => set((s) => (s.open ? { open: false, startVoice: false } : { open: true })),
  openWithVoice: () => set({ open: true, startVoice: true }),
  clearStartVoice: () => set({ startVoice: false }),
}))
