import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
  User
} from 'firebase/auth'

import { app } from './firebaseConfig'

const auth = getAuth(app)

export const firebaseAuth = {
  signIn: (email: string, password: string) => signInWithEmailAndPassword(auth, email, password),
  signUp: (email: string, password: string) =>
    createUserWithEmailAndPassword(auth, email, password),
  signOut: () => signOut(auth),
  updateProfile: (user: User, data: { displayName?: string }) => updateProfile(user, data),
  onAuthStateChanged: (cb: (user: User | null) => void) => onAuthStateChanged(auth, cb)
}
