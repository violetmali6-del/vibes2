// InitializeMap.ts
import { nextTick, Ref } from 'vue'
import type * as Leaflet from 'leaflet'
import { onMapClick } from './mapEvents'
import type { MarkerRef, UserRef, MapContainer, MapRef, LatLng, Layers } from '@/types/types'
import { loadRatedLocations } from '@/composable/loadRatedLocations'

export async function initializeMap(
  mapContainer: MapContainer,
  center: Ref<LatLng>,
  map: MapRef,
  user: UserRef,
  marker: MarkerRef
): Promise<Layers | null> {
  await nextTick()
  if (!mapContainer.value) return null

  // Lazy-load Leaflet to reduce initial bundle size
  const LeafletModule: any = await import('leaflet')
  const L: typeof Leaflet = (LeafletModule.default || LeafletModule) as typeof Leaflet

  map.value = L.map(mapContainer.value).setView([center.value.lat, center.value.lng], 10)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map.value)

  const averageLayer = L.layerGroup().addTo(map.value)
  const clickLayer = L.layerGroup().addTo(map.value)
  const detailedLayer = L.layerGroup().addTo(map.value)
  const highlightLayer = L.featureGroup().addTo(map.value)

  const layers: Layers = {
    average: averageLayer,
    click: clickLayer,
    detailed: detailedLayer,
    highlight: highlightLayer
  }

  await loadRatedLocations(averageLayer)
  if (user.value) {
    const netherlandsBounds = L.latLngBounds([50.75, 3.35], [53.55, 7.25])

    map.value.on('click', (event: Leaflet.LeafletMouseEvent) => {
      if (netherlandsBounds.contains(event.latlng)) {
        onMapClick(event, map, user, center, marker, layers)
      } else {
        L.popup()
          .setLatLng(event.latlng)
          .setContent('You can only rate locations inside the Netherlands.')
          .openOn(map.value!)
      }
    })
  }

  return layers
}
