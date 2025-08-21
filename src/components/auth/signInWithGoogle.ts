// signInWithGoogle.ts

import { getAuth, signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { storeAuthData } from '@/utils/authStorage'

export async function signInWithGoogle(): Promise<void> {
  const auth = getAuth()
  const provider = new GoogleAuthProvider()
  try {
    const result = await signInWithPopup(auth, provider)
    await storeAuthData(result.user)
  } catch (error) {
    console.error('Google sign-in failed', error)
  }
}
