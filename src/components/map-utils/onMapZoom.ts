// onMapZoom.ts
import { getAllUserRatings } from '../rating/ratingsService'
import { createEmojiIcon, addMarkersToLayer, clearLayer } from './markerUtils'
import { getEmojiFromRating, matchFilter, getAverageRating } from '../rating/ratingUtils'
import { loadRatedLocations } from '@/composable/loadRatedLocations'
import L from 'leaflet'
import type { MapRef, UserRating, Layers, LatLng, CategoryType } from '@/types/types'

import { useAppStateStore } from '@/stores/appStateStore'

import PopupDisplay from '@/composable/PopupDisplay.vue'

import { mountVueComponent } from '@/utils/mountVueComponent'

function createPopupWithVueComponent(rating: UserRating, onRefresh: () => void): HTMLElement {
  return mountVueComponent(PopupDisplay, { rating, onRefresh })
}

export async function onMapZoom(map: MapRef, layers: Layers, center?: LatLng): Promise<void> {
  if (center) {
    map.value.setView([center.lat, center.lng], 13)
  }

  const zoomLevel = map.value.getZoom()
  const userId = localStorage.getItem('userId')
  const { selectedFilter, selectedCategory } = useAppStateStore()

  clearLayer(layers.click)
  clearLayer(layers.detailed)
  clearLayer(layers.average)

  if (zoomLevel < 12) {
    await loadRatedLocations(layers.average)
    map.value.addLayer(layers.average)
  } else {
    const userRatings = await getAllUserRatings()

    const getValueForCategory = (r: UserRating, category: CategoryType): number | null => {
      if (category === 'overall') return r.average
      const val = r.ratings?.[category]
      return typeof val === 'number' ? val : null
    }

    const cityRatings: { [city: string]: { lat: number; lng: number; ratings: number[] } } = {}
    userRatings.forEach((rating) => {
      const value = getValueForCategory(rating, selectedCategory)
      if (value == null) return
      const city = rating.city
      if (!cityRatings[city]) {
        cityRatings[city] = { lat: rating.lat, lng: rating.lng, ratings: [] }
      }
      cityRatings[city].ratings.push(value)
    })

    Object.entries(cityRatings).forEach(([city, { lat, lng, ratings }]) => {
      const averageRating = getAverageRating(ratings)
      if (matchFilter(selectedFilter, averageRating)) {
        const markers = userRatings
          .filter((rating) => rating.city === city)
          .map((rating) => {
            const isUserRating = rating.userId === userId
            const value = getValueForCategory(rating, selectedCategory) ?? rating.average
            return {
              lat: rating.lat,
              lng: rating.lng,
              icon: createEmojiIcon(getEmojiFromRating(value), isUserRating),
              popupContent: createPopupWithVueComponent(rating, () => {
                onMapZoom(map, layers)
              })
            }
          })

        addMarkersToLayer(layers.detailed, markers)
      }
    })
    map.value.removeLayer(layers.average)
  }
}
