import { ref } from 'vue'

export interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  duration?: number
  dismissible?: boolean
  key?: string
}

const notifications = ref<Notification[]>([])

export function useNotification() {
  function show(notification: Omit<Notification, 'id'>) {
    const id = Date.now().toString()
    const newNotification: Notification = {
      id,
      dismissible: true,
      ...notification,
      duration: 5000
    }

    notifications.value.push(newNotification)

    // Auto-remove after duration
    if (newNotification.duration && newNotification.duration > 0) {
      setTimeout(() => {
        remove(id)
      }, newNotification.duration)
    }

    return id
  }

  function showOnce(notification: Omit<Notification, 'id'> & { key: string }) {
    const existing = notifications.value.find((n) => n.key === notification.key)
    if (existing) return existing.id
    return show(notification)
  }

  function remove(id: string) {
    const index = notifications.value.findIndex((n) => n.id === id)
    if (index > -1) {
      notifications.value.splice(index, 1)
    }
  }

  function clear() {
    notifications.value = []
  }

  // Convenience methods
  function showInfo(title: string, message: string, duration?: number) {
    return show({ type: 'info', title, message, duration })
  }

  function showSuccess(title: string, message: string, duration?: number) {
    return show({ type: 'success', title, message, duration })
  }

  function showWarning(title: string, message: string, duration?: number) {
    return show({ type: 'warning', title, message, duration })
  }

  function showWarningOnce(key: string, title: string, message: string, duration?: number) {
    return showOnce({ key, type: 'warning', title, message, duration })
  }

  function showError(title: string, message: string, duration?: number) {
    return show({ type: 'error', title, message, duration })
  }

  return {
    notifications,
    show,
    remove,
    clear,
    showInfo,
    showSuccess,
    showWarning,
    showWarningOnce,
    showError
  }
}
