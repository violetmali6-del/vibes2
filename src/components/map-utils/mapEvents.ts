//mapEvents.ts

import { createEmojiRatingPopup } from './createEmojiRatingPopup'
import { updateCity } from './cityUtils'
import { checkIfUserHasRated } from '../rating/ratingsService'
import type { MarkerRef, UserRef, MapRef, LatLng, Layers } from '@/types/types'
import type { Ref } from 'vue'
import L from 'leaflet'
import { useAppStateStore } from '@/stores/appStateStore'
import { onMapZoom } from './onMapZoom'

export async function onMapClick(
  event: L.LeafletMouseEvent,
  map: MapRef,
  user: UserRef,
  center: Ref<LatLng>,
  marker: MarkerRef,
  layers: Layers
): Promise<void> {
  if (!user || !user.value) {
    return
  }

  center.value = { lat: event.latlng.lat, lng: event.latlng.lng }
  const city = await updateCity(center.value.lat, center.value.lng)

  layers.click.clearLayers()
  const clickMarker = L.marker([center.value.lat, center.value.lng])
  layers.click.addLayer(clickMarker)

  if (user.value?.uid) {
    const appState = useAppStateStore()
    const result = await checkIfUserHasRated(user.value.uid)
    const hasRated = result.hasRated
    if (hasRated) {
      appState.markRated()
    } else {
      appState.markUnrated()
      appState.enablePopup()
    }
    if (!appState.allowOpenPopup) {
      return
    }
    if (!hasRated && appState.allowOpenPopup) {
      const container = await createEmojiRatingPopup(
        user.value.uid,
        city,
        center.value.lat,
        center.value.lng,
        map,
        onMapZoom,
        layers
      )
      clickMarker.bindPopup(container).openPopup()
    }
  }
}
