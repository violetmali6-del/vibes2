//  stores\mapStore.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { MapRef, selectedFilterOption } from '@/types/types'
import { FilterType } from '@/types/types'
import L from 'leaflet'

export const useMapStore = defineStore('map', () => {
  // Map position/state
  const lat = ref<number>(52.3676)
  const lng = ref<number>(4.9041)
  const city = ref<string>('Amsterdam')

  // Map instance
  const map = ref<MapRef>({ value: undefined })

  // Layers
  const averageEmojiLayer = ref<L.LayerGroup | null>(null)
  const clickMarkerLayer = ref<L.LayerGroup | null>(null)
  const detailedEmojiLayer = ref<L.LayerGroup | null>(null)

  // UI state
  const isLoading = ref<boolean>(true)
  const selectedFilter = ref<selectedFilterOption>(FilterType.All)

  // Actions
  function setCenter(newLat: number, newLng: number) {
    lat.value = newLat
    lng.value = newLng
  }

  function setCity(newCity: string) {
    city.value = newCity
  }

  function setSelectedFilter(filter: selectedFilterOption) {
    selectedFilter.value = filter
  }

  function setLoading(loading: boolean) {
    isLoading.value = loading
  }

  function setLayers(
    layers: Partial<{
      average: L.LayerGroup | null
      click: L.LayerGroup | null
      detailed: L.LayerGroup | null
    }>
  ) {
    if (layers.average !== undefined) averageEmojiLayer.value = layers.average
    if (layers.click !== undefined) clickMarkerLayer.value = layers.click
    if (layers.detailed !== undefined) detailedEmojiLayer.value = layers.detailed
  }

  return {
    // State
    lat,
    lng,
    city,
    map,
    averageEmojiLayer,
    clickMarkerLayer,
    detailedEmojiLayer,
    isLoading,
    selectedFilter,

    // Actions
    setCenter,
    setCity,
    setSelectedFilter,
    setLoading,
    setLayers
  }
})
