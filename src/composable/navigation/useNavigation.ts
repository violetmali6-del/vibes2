// useNavigation.ts
import { ref, watchEffect, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useAuthService } from '@/composable/auth/useAuthService'
import { useAppStateStore } from '@/stores/appStateStore'

export function useNavigation() {
  const router = useRouter()
  const authStore = useAuthStore()
  const { logout } = useAuthService()
  const appState = useAppStateStore()

  // State
  const showMainMenu = ref(false)
  const showProfileMenu = ref(false)
  const username = ref('User')

  // Computed
  const isLoggedIn = computed(() => authStore.isLoggedIn)
  const currentUser = computed(() => authStore.user)

  // Methods
  const toggleMainMenu = () => {
    showMainMenu.value = !showMainMenu.value
    if (showMainMenu.value) {
      showProfileMenu.value = false
    }
  }

  const toggleProfileMenu = () => {
    showProfileMenu.value = !showProfileMenu.value
    if (showProfileMenu.value) {
      showMainMenu.value = false
    }
  }

  const closeAllMenus = () => {
    showMainMenu.value = false
    showProfileMenu.value = false
  }

  const handleLogout = async () => {
    await logout()
    router.replace('/auth')
    appState.setUserRatedCity(null)
    appState.setUserCityLat(null)
    appState.setUserCityLng(null)
    closeAllMenus()
  }

  const navigateTo = (route: string) => {
    router.push(route)
    closeAllMenus()
  }

  // Watch for user changes
  watchEffect(() => {
    if (currentUser.value?.displayName) {
      username.value = currentUser.value.displayName.replace(/"/g, '')
    }
  })

  return {
    // State
    showMainMenu,
    showProfileMenu,
    username,

    // Computed
    isLoggedIn,
    currentUser,

    // Methods
    toggleMainMenu,
    toggleProfileMenu,
    closeAllMenus,
    handleLogout,
    navigateTo
  }
}
