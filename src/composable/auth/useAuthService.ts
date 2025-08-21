// useAuthService.ts
import { firebaseAuth } from '@/firebase/firebaseAuth'
import { useAuthStore } from '@/stores/authStore'
import { storeAuthData, clearAuthData } from '@/utils/authStorage'

export function useAuthService() {
  const authStore = useAuthStore()

  async function initializeAuth() {
    return new Promise<void>((resolve) => {
      const unsubscribe = firebaseAuth.onAuthStateChanged((user) => {
        authStore.setUser(user)
        resolve()
        unsubscribe()
      })
    })
  }

  async function login(email: string, password: string) {
    const userCredential = await firebaseAuth.signIn(email, password)
    await storeAuthData(userCredential.user)
    authStore.setUser(userCredential.user)
  }

  async function signup(name: string, email: string, password: string) {
    const userCredential = await firebaseAuth.signUp(email, password)
    await firebaseAuth.updateProfile(userCredential.user, { displayName: name })
    await storeAuthData(userCredential.user)
    authStore.setUser(userCredential.user)
  }

  async function logout() {
    await firebaseAuth.signOut()
    clearAuthData()
    authStore.setUser(null)
  }

  return { initializeAuth, login, signup, logout }
}
