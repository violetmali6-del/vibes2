// mapViewStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useMapViewStore = defineStore('mapView', () => {
  const centerLat = ref<number | null>(null)
  const centerLng = ref<number | null>(null)
  const zoom = ref<number | null>(null)

  function setCenter(lat: number, lng: number) {
    centerLat.value = lat
    centerLng.value = lng
  }

  function setZoom(nextZoom: number) {
    zoom.value = nextZoom
  }

  function reset() {
    centerLat.value = null
    centerLng.value = null
    zoom.value = null
  }

  return {
    centerLat,
    centerLng,
    zoom,
    setCenter,
    setZoom,
    reset
  }
})
