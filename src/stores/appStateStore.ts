//appStateStore.ts

import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { selectedFilterOption, CategoryType } from '@/types/types'
import { FilterType } from '@/types/types'
import { checkIfUserHasRated } from '@/components/rating/ratingsService'

export const useAppStateStore = defineStore('appState', () => {
  // State
  const hasRated = ref<boolean>(false)
  const allowOpenPopup = ref<boolean>(true)
  const userRatedCity = ref<string>('Amsterdam')
  const userCityLat = ref<number | null>(null)
  const userCityLng = ref<number | null>(null)
  const selectedFilter = ref<selectedFilterOption>(FilterType.All)
  const selectedCategory = ref<CategoryType>('overall')

  // Actions
  function enablePopup() {
    allowOpenPopup.value = true
  }

  function disablePopup() {
    allowOpenPopup.value = false
  }

  function markRated() {
    hasRated.value = true
  }

  function markUnrated() {
    hasRated.value = false
  }

  function setUserRatedCity(city: string | null) {
    userRatedCity.value = city as any
  }

  function setUserCityLng(lng: number | null) {
    userCityLng.value = lng
  }

  function setUserCityLat(lat: number | null) {
    userCityLat.value = lat
  }

  function setSelectedFilter(filter: selectedFilterOption) {
    selectedFilter.value = filter
  }

  function setSelectedCategory(category: CategoryType) {
    selectedCategory.value = category
  }

  function resetRatingState() {
    hasRated.value = false
    allowOpenPopup.value = true
    userRatedCity.value = null as any
    userCityLng.value = null
    userCityLat.value = null
    selectedFilter.value = FilterType.All
    selectedCategory.value = 'overall'
  }

  function applyUserRatingState(payload: {
    hasRated: boolean
    city: string | null
    lat: number | null
    lng: number | null
  }) {
    if (payload.hasRated && payload.city && payload.lat != null && payload.lng != null) {
      markRated()
      setUserRatedCity(payload.city)
      setUserCityLat(payload.lat)
      setUserCityLng(payload.lng)
    } else {
      markUnrated()
      setUserRatedCity(null)
      setUserCityLat(null)
      setUserCityLng(null)
    }
  }

  async function refreshUserRatingState(userId: string | null) {
    if (!userId) {
      applyUserRatingState({ hasRated: false, city: null, lat: null, lng: null })
      return
    }
    const result = await checkIfUserHasRated(userId)
    applyUserRatingState({
      hasRated: result.hasRated,
      city: result.ratedCity,
      lat: result.lat,
      lng: result.lng
    })
  }

  return {
    // State
    hasRated,
    allowOpenPopup,
    userRatedCity,
    userCityLng,
    userCityLat,
    selectedFilter,
    selectedCategory,
    // Actions
    enablePopup,
    disablePopup,
    markRated,
    markUnrated,
    setUserRatedCity,
    setUserCityLng,
    setUserCityLat,
    setSelectedFilter,
    setSelectedCategory,
    resetRatingState,
    refreshUserRatingState
  }
})
