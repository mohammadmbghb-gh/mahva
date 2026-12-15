import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

/* ──────────────────────────────────────────────────────────────────────────
 * روتینگ جنریک پنل‌ها و مودال‌ها در URL (قابل اشتراک‌گذاری و سازگار با Back/Forward):
 * 
 *   ?panel=user:123    → باز شدن پنل جزئیات کاربر ۱۲۳ از سمت چپ
 *   ?edit=user:123     → باز شدن مودال ویرایش کاربر ۱۲۳
 *   ?edit=user:new     → باز شدن مودال ایجاد کاربر جدید
 *   ?drawer=filters    → باز شدن دراور فیلترها
 * ────────────────────────────────────────────────────────────────────────── */

export interface ActivePanelState {
  type: string
  id?: string
}

export interface ActiveModalState {
  type: string
  id?: string
  isNew?: boolean
}

export function usePanelRouting() {
  const [searchParams, setSearchParams] = useSearchParams()

  const panelParam = searchParams.get('panel')
  const editParam = searchParams.get('edit')
  const drawerParam = searchParams.get('drawer')

  const mutate = useCallback((fn: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams)
    fn(next)
    setSearchParams(next)
  }, [searchParams, setSearchParams])

  /* پنل اسلاید-اور (Slide-over / Drawer چپ) */
  const activePanel = useMemo<ActivePanelState | null>(() => {
    if (!panelParam) return null
    const [type, id] = panelParam.split(':')
    return { type, id }
  }, [panelParam])

  /* مودال باز (Modal Dialog) */
  const activeModal = useMemo<ActiveModalState | null>(() => {
    if (!editParam) return null
    const [type, id] = editParam.split(':')
    return { type, id, isNew: id === 'new' }
  }, [editParam])

  const isPanelOpen = Boolean(panelParam || drawerParam)
  const isModalOpen = Boolean(editParam)

  const openPanel = useCallback((type: string, id?: string) => {
    mutate((p) => {
      p.delete('drawer')
      p.set('panel', id ? `${type}:${id}` : type)
    })
  }, [mutate])

  const closePanel = useCallback(() => {
    mutate((p) => {
      p.delete('panel')
      p.delete('drawer')
    })
  }, [mutate])

  const openModal = useCallback((type: string, id: string = 'new') => {
    mutate((p) => {
      p.set('edit', `${type}:${id}`)
    })
  }, [mutate])

  const closeModal = useCallback(() => {
    mutate((p) => {
      p.delete('edit')
    })
  }, [mutate])

  const openDrawer = useCallback((drawerName: string = 'filters') => {
    mutate((p) => {
      p.delete('panel')
      p.set('drawer', drawerName)
    })
  }, [mutate])

  const closeDrawer = useCallback(() => {
    mutate((p) => {
      p.delete('drawer')
    })
  }, [mutate])

  return {
    activePanel,
    activeModal,
    drawerParam,
    isPanelOpen,
    isModalOpen,
    openPanel,
    closePanel,
    openModal,
    closeModal,
    openDrawer,
    closeDrawer,
  }
}
