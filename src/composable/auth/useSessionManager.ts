import { onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { isTokenExpired } from '@/utils/authStorage'
import { useNotification } from '@/composable/useNotification'

let expirationCheckInterval: ReturnType<typeof setInterval> | null = null

export function useSessionManager() {
  const router = useRouter()
  const { showWarningOnce } = useNotification()

  function startSessionMonitoring(logoutCallback: () => void) {
    if (expirationCheckInterval) return

    expirationCheckInterval = setInterval(() => {
      if (isTokenExpired()) {
        stopSessionMonitoring()
        closeAllMapPopups()
        logoutCallback()

        // Only redirect to login if user is on a protected route
        const currentRoute = router.currentRoute.value
        const isProtectedRoute = currentRoute.meta?.requiresAuth === true
        const isAuthRoute = currentRoute.name === 'auth'

        if (isProtectedRoute && !isAuthRoute) {
          // User is on protected page - redirect to login
          router.push({ name: 'auth', query: { expired: 'true', redirect: currentRoute.fullPath } })
        } else if (!isAuthRoute) {
          // User is on public page - stay there but show notification
          showSessionExpiredNotification()
        }
        // If already on auth page, do nothing
      }
    }, 5000)
  }

  function stopSessionMonitoring() {
    if (expirationCheckInterval) {
      clearInterval(expirationCheckInterval)
      expirationCheckInterval = null
    }
  }

  function closeAllMapPopups() {
    const popupElements = document.querySelectorAll('.leaflet-popup')
    popupElements.forEach((popup) => {
      const closeButton = popup.querySelector('.leaflet-popup-close-button')
      if (closeButton) {
        ;(closeButton as HTMLElement).click()
      }
    })

    const overlayElements = document.querySelectorAll('.leaflet-popup-overlay')
    overlayElements.forEach((overlay) => {
      ;(overlay as HTMLElement).click()
    })
  }

  function showSessionExpiredNotification() {
    showWarningOnce(
      'session-expired',
      'Session Expired',
      'Your session has expired. You can continue browsing or log in again to access protected features.',
      8000
    )
  }

  // Cleanup on unmount
  onUnmounted(() => {
    stopSessionMonitoring()
  })

  return {
    startSessionMonitoring,
    stopSessionMonitoring,
    closeAllMapPopups
  }
}
