import { router } from '@inertiajs/react'

export function reloadOnHistoryNavigation() {
  let pendingReload: number | undefined

  router.on('navigate', (event) => {
    if (pendingReload !== undefined) window.cancelAnimationFrame(pendingReload)
    if (event.detail.type !== 'history') return

    const historyUrl = new URL(event.detail.page.url, window.location.href)
    pendingReload = window.requestAnimationFrame(() => {
      pendingReload = undefined
      if (window.location.href !== historyUrl.href) return
      router.reload({ only: Object.keys(event.detail.page.scrollProps ?? {}) })
    })
  })
}
