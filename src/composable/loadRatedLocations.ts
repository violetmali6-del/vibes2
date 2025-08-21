//loadRatedLocations.ts

import L from 'leaflet'
import { getAllUserRatings } from '../components/rating/ratingsService'
import { useAppStateStore } from '@/stores/appStateStore'

import {
  createAverageEmojiIcon,
  addMarkersToLayer,
  clearLayer
} from '../components/map-utils/markerUtils'
import { matchFilter, getAverageRating, getAverageEmoji } from '../components/rating/ratingUtils'
import type { UserRating, CityRatings, selectedFilterOption, CategoryType } from '@/types/types'

let cityRatings: { [city: string]: CityRatings } = {}

export async function loadRatedLocations(averageEmojiLayer: L.LayerGroup): Promise<void> {
  try {
    const userRatings: UserRating[] = await getAllUserRatings()

    const { selectedFilter, selectedCategory } = useAppStateStore()

    // Build city ratings based on selected category
    const getValueForCategory = (r: UserRating, category: CategoryType): number | null => {
      if (category === 'overall') return r.average
      const val = r.ratings?.[category]
      return typeof val === 'number' ? val : null
    }

    cityRatings = {}
    userRatings.forEach((r) => {
      const value = getValueForCategory(r, selectedCategory)
      if (value == null) return
      const city = r.city
      if (!cityRatings[city]) {
        cityRatings[city] = { lat: r.lat, lng: r.lng, ratings: [] }
      }
      cityRatings[city].ratings.push(value)
    })

    updateMapMarkers(selectedFilter, averageEmojiLayer)
  } catch (error) {
    console.error('Error loading rated locations:', error)
  }
}

export function updateMapMarkers(
  selectedFilter: selectedFilterOption,
  averageEmojiLayer: L.LayerGroup
): void {
  clearLayer(averageEmojiLayer)

  const markers = Object.entries(cityRatings)
    .map(([city, { lat, lng, ratings }]) => {
      const average = getAverageRating(ratings)
      return { city, lat, lng, average }
    })
    .filter(
      ({ average }) =>
        average !== null && (selectedFilter === 'all' || matchFilter(selectedFilter, average!))
    )
    .map(({ city, lat, lng, average }) => ({
      lat,
      lng,
      icon: createAverageEmojiIcon(average!),
      popupContent: `Average Rating for ${city}: ${getAverageEmoji(average!)}`
    }))

  addMarkersToLayer(averageEmojiLayer, markers)
}
