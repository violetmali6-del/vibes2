// RatingsService.ts
import { ref as dbRef, get, set, update, remove } from 'firebase/database'

import { database } from '@/firebase/firebaseConfig'
import type { UserRating, RatingUpdateData } from '@/types/types'
import { useAppStateStore } from '@/stores/appStateStore'

export async function saveUserLocationAndRating(
  userId: string,
  cityName: string,
  rating: number,
  lat: number,
  lng: number
) {
  const cityId = createCityId(cityName)
  const userRef = dbRef(database, `ratings/users/${userId}`)
  await set(userRef, { cityId, lat, lng, rating })
}

export function createCityId(cityName: string) {
  return cityName.replace(/\s+/g, '_')
}

export async function updateUserRating(
  userId: string,
  ratingData: RatingUpdateData
): Promise<void> {
  const userRef = dbRef(database, `ratings/users/${userId}`)
  await update(userRef, ratingData)
}
export async function getUserRatingByCity(userId: string, city: string): Promise<UserRating> {
  const allRatings = await getAllUserRatings()
  const rating = allRatings.find((r) => r.userId === userId && r.city === city)
  if (!rating) throw new Error('Rating not found')
  return rating
}

export async function deleteUserRating(userId: string): Promise<void> {
  const userRef = dbRef(database, `ratings/users/${userId}`)
  const appState = useAppStateStore()
  await remove(userRef)
  appState.setUserRatedCity(null)
  appState.markUnrated()
  appState.enablePopup()
  appState.setUserCityLat(null)
  appState.setUserCityLng(null)
}

export async function getUserRating(userId: string): Promise<UserRating | null> {
  const userRatingRecord = dbRef(database, `ratings/users/${userId}`)
  const userRatingData = await get(userRatingRecord)
  return userRatingData.exists() ? userRatingData.val() : null
}

export async function checkIfUserHasRated(userId: string): Promise<{
  hasRated: boolean
  ratedCity: string | null
  lat: number | null
  lng: number | null
}> {
  const userRef = dbRef(database, `ratings/users/${userId}`)
  const snapshot = await get(userRef)
  if (snapshot.exists()) {
    const data = snapshot.val()
    return {
      hasRated: true,
      ratedCity: data.city || null,
      lat: data.lat || null,
      lng: data.lng || null
    }
  }

  return {
    hasRated: false,
    ratedCity: null,
    lat: null,
    lng: null
  }
}

export async function getAllUserRatings(): Promise<UserRating[]> {
  const allUserRatingsData = await get(dbRef(database, 'ratings/users'))
  const userRatings: UserRating[] = []
  allUserRatingsData.forEach((userRatingData) => {
    const userId = userRatingData.key
    const { average, lat, lng, city, comment, ratings, timestamp } = userRatingData.val()
    userRatings.push({ userId, average, lat, lng, city, comment, ratings, timestamp })
  })
  return userRatings
}
