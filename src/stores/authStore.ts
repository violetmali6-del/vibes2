//  authStore.ts

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { isTokenExpired, clearAuthData } from '@/utils/authStorage'
import { useSessionManager } from '@/composable/auth/useSessionManager'
import { useAuthEvents } from '@/composable/auth/useAuthEvents'
import type { User } from 'firebase/auth'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(null)
  const { startSessionMonitoring, stopSessionMonitoring } = useSessionManager()
  const { dispatchLoginEvent, dispatchLogoutEvent } = useAuthEvents()

  // Getters
  const isLoggedIn = computed(() => {
    if (!user.value) return false
    if (isTokenExpired()) {
      logout()
      return false
    }
    return true
  })

  const userId = computed(() => user.value?.uid || null)
  const userEmail = computed(() => user.value?.email || null)

  // Actions
  function setUser(newUser: User | null) {
    user.value = newUser

    if (newUser) {
      startSessionMonitoring(logout)
      dispatchLoginEvent()
    } else {
      stopSessionMonitoring()
      dispatchLogoutEvent()
    }
  }

  function logout() {
    setUser(null)
    clearAuthData()
  }

  return {
    // State
    user,
    // Getters
    isLoggedIn,
    userId,
    userEmail,
    // Actions
    setUser,
    logout
  }
})
