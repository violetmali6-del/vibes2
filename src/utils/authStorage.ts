// src/utils/authStorage.ts

export async function storeAuthData(user: any) {
  const token = await user.getIdToken()
  const userId = user.uid
  const expiresIn = 60 * 60 * 1000
  //const expiresIn = 30 * 1000 // 30 seconds for testing

  localStorage.setItem('token', token)
  localStorage.setItem('userId', userId)
  localStorage.setItem('tokenExpiration', (new Date().getTime() + expiresIn).toString())
}

export function clearAuthData() {
  localStorage.removeItem('token')
  localStorage.removeItem('userId')
  localStorage.removeItem('tokenExpiration')
}

export function isTokenExpired(): boolean {
  const expiration = localStorage.getItem('tokenExpiration')
  if (!expiration) return true

  const expirationTime = parseInt(expiration)
  const currentTime = new Date().getTime()

  return currentTime > expirationTime
}

export function getStoredAuthData() {
  const token = localStorage.getItem('token')
  const userId = localStorage.getItem('userId')
  const isExpired = isTokenExpired()

  return {
    token,
    userId,
    isExpired,
    isValid: !!(token && userId && !isExpired)
  }
}
