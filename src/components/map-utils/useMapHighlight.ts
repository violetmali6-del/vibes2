import L from 'leaflet'
import type { Ref } from 'vue'
import type { Layers, MapRef, HighlightDetail } from '@/types/types'

type BBox = [number, number, number, number] // [south, west, north, east]

export function useMapHighlight(map: MapRef, layers: Ref<Layers | null>) {
  function clearHighlight() {
    if (!layers.value) return
    layers.value.highlight.clearLayers()
  }

  function highlightPolygon(feature: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>) {
    if (!layers.value) return
    const styled = L.geoJSON(feature as any, {
      style: {
        color: '#2563eb',
        weight: 3,
        opacity: 0.9,
        fillColor: '#60a5fa',
        fillOpacity: 0.15
      }
    })
    layers.value.highlight.addLayer(styled)
    layers.value.highlight.bringToFront()
    try {
      const bounds = styled.getBounds()
      if (bounds && map.value) {
        map.value.flyToBounds(bounds, {
          padding: [20, 20],
          maxZoom: 16,
          animate: true,
          duration: 1.2
        } as any)
      }
    } catch {}
  }

  function highlightBBox(bbox: BBox) {
    if (!layers.value || !map.value) return
    const [south, west, north, east] = bbox
    try {
      const rect = L.rectangle(
        [
          [south, west],
          [north, east]
        ],
        { color: '#2563eb', weight: 3, fillColor: '#60a5fa', fillOpacity: 0.15 }
      )
      layers.value.highlight.addLayer(rect)
      layers.value.highlight.bringToFront()
    } catch {}
    map.value.flyToBounds(
      [
        [south, west],
        [north, east]
      ],
      { padding: [20, 20], maxZoom: 16, animate: true, duration: 1.2 } as any
    )
  }

  function centerOn(lat: number, lng: number) {
    if (!map.value) return
    const desiredZoom = Math.min(16, Math.max(14, map.value?.getZoom() ?? 14))
    map.value?.flyTo([lat, lng], desiredZoom, {
      animate: true,
      duration: 1.0,
      easeLinearity: 0.25
    })
  }

  function handleHighlight(detail: HighlightDetail) {
    if (!layers.value || !map.value) return
    clearHighlight()

    if (detail.polygon) {
      try {
        highlightPolygon(detail.polygon)
        return
      } catch {}
    }

    if (detail.bbox) {
      highlightBBox(detail.bbox)
      return
    }

    centerOn(detail.lat, detail.lng)
  }

  function onWindowHighlight(e: Event) {
    const custom = e as CustomEvent<HighlightDetail>
    handleHighlight(custom.detail)
  }

  function onWindowZoomToLocation(e: Event) {
    const custom = e as CustomEvent<{ lat: number; lng: number }>
    const { lat, lng } = custom.detail
    if (!layers.value) return
    // Do not clear highlight here; only recenter
    const desiredZoom = Math.min(16, Math.max(14, map.value?.getZoom() ?? 14))
    map.value?.flyTo([lat, lng], desiredZoom, { animate: true, duration: 1.0, easeLinearity: 0.25 })
  }

  function registerWindowListeners() {
    window.addEventListener('highlight-area', onWindowHighlight)
    window.addEventListener('zoom-to-location', onWindowZoomToLocation)
  }

  function unregisterWindowListeners() {
    window.removeEventListener('highlight-area', onWindowHighlight)
    window.removeEventListener('zoom-to-location', onWindowZoomToLocation)
  }

  return {
    clearHighlight,
    highlightPolygon,
    highlightBBox,
    centerOn,
    handleHighlight,
    registerWindowListeners,
    unregisterWindowListeners
  }
}
