import type { Ref } from 'vue'
import type { Layers, MapRef } from '@/types/types'
import { onMapZoom } from './onMapZoom'

export function useMapZoom(map: MapRef, layers: Ref<Layers | null>) {
  function setupZoomListener() {
    if (map.value) {
      map.value.off('zoomend')
      map.value.on('zoomend', async () => {
        if (layers.value) {
          await onMapZoom(map, layers.value as Layers)
        }
      })
    }
  }

  async function refreshLayers() {
    if (layers.value) {
      await onMapZoom(map, layers.value as Layers)
    }
  }

  return { setupZoomListener, refreshLayers }
}
