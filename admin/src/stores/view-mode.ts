import { create } from 'zustand'

/** حالت نمایش هر جدول مدیریتی: list (جدول) یا grid (کارت) */
export type ViewMode = 'list' | 'grid'

/** کلید صفحه‌ای که حالت نمایش مستقل دارد */
export type ViewKey = 'songs' | 'albums' | 'providers' | 'genres' | 'tags' | 'publishers' | 'please' | 'collections'

interface ViewModeState {
  /** حالت نمایش به ازای هر صفحه — پیش‌فرض همه list */
  views: Record<ViewKey, ViewMode>
  setView: (key: ViewKey, mode: ViewMode) => void
}

export const useViewMode = create<ViewModeState>((set) => ({
  views: { songs: 'list', albums: 'list', providers: 'list', genres: 'list', tags: 'list', publishers: 'list', please: 'list', collections: 'list' },
  setView: (key, mode) =>
    set((s) => ({ views: { ...s.views, [key]: mode } })),
}))

/**
 * هوک کمکی برای استفادهٔ راحت در صفحه‌ها.
 * مقدار حالت نمایش و setter مخصوص همان صفحه را برمی‌گرداند:
 *   const [view, setView] = useView('albums')
 */
export function useView(key: ViewKey): readonly [ViewMode, (mode: ViewMode) => void] {
  const view = useViewMode((s) => s.views[key])
  const setView = useViewMode((s) => s.setView)
  return [view, (mode: ViewMode) => setView(key, mode)] as const
}
