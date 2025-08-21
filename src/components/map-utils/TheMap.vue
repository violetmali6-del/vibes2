<!--TheMap-->
<template>
  <div class="w-full">
    <div v-if="isLoading" class="flex justify-center items-center h-[calc(100vh-3.5rem)]">
      <Spinner />
    </div>

    <div v-else>
      <div class="hidden md:block fixed top-4 left-20 z-[999]">
        <SearchPostalCode />
      </div>

      <div class="hidden md:block fixed top-4 right-24 z-[999]">
        <FilterComponent @moodChanged="updateMood" @categoryChanged="updateCategory" />
      </div>

      <UserLocation class="fixed z-[999] bottom-28 right-5 flex flex-col items-center" />

      <div class="w-full overflow-hidden relative">
        <div ref="mapContainer" class="w-full h-[calc(100vh)] overflow-hidden"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Spinner from '../widgets/BaseSpinner.vue'
import FilterComponent from '../filter/FilterComponent.vue'
import type {
  MapRef,
  LatLng,
  UserRef,
  selectedFilterOption,
  CategoryType,
  Layers,
  MarkerRef
} from '@/types/types'
import { useAppStateStore } from '@/stores/appStateStore'
import UserLocation from './UserLocation.vue'
import SearchPostalCode from './SearchPostalCode.vue'
import { useAuthStore } from '@/stores/authStore'
import { onMounted, watch, onUnmounted, ref } from 'vue'
import { useAuthService } from '@/composable/auth/useAuthService'
import { initializeMap } from './initializeMap'
import { checkIfUserHasRated } from '../rating/ratingsService'
import { useMapHighlight } from './useMapHighlight.ts'
import { useMapZoom } from './useMapZoom.ts'

const appState = useAppStateStore()
const authStore = useAuthStore()

const map: MapRef = ref(null)

const mapContainer = ref<HTMLDivElement | null>(null)
const marker = ref(null) as MarkerRef
const user = ref(null) as UserRef
const isLoading = ref<boolean>(true)

const layers = ref<Layers | null>(null)

const center = ref<LatLng>({
  lat: appState.userCityLat ?? 52.3676,
  lng: appState.userCityLng ?? 4.9041
})

const { initializeAuth } = useAuthService()

const { registerWindowListeners, unregisterWindowListeners } = useMapHighlight(map, layers)
const { setupZoomListener, refreshLayers } = useMapZoom(map, layers)

const updateMood = (filter: selectedFilterOption) => {
  appState.setSelectedFilter(filter)
  refreshLayers()
}

const updateCategory = (category: CategoryType) => {
  appState.setSelectedCategory(category)
  refreshLayers()
}

const initializeComponent = async () => {
  // Initialize auth session (idempotent)
  await initializeAuth()
  user.value = authStore.user

  if (authStore.user?.uid) {
    const result = await checkIfUserHasRated(authStore.user.uid)

    if (result.hasRated && result.ratedCity) {
      appState.setUserRatedCity(result.ratedCity)
      appState.setUserCityLat(result.lat)
      appState.setUserCityLng(result.lng)
      appState.markRated()
    } else {
      appState.markUnrated()
      appState.setUserRatedCity(null)
      appState.setUserCityLat(null)
      appState.setUserCityLng(null)
    }
  }

  // Ensure center reflects latest store values or fallback
  center.value = {
    lat: appState.userCityLat ?? 52.3676,
    lng: appState.userCityLng ?? 4.9041
  }

  isLoading.value = false

  const createdLayers = await initializeMap(mapContainer, center, map, user, marker)
  layers.value = createdLayers

  setupZoomListener()
}

onMounted(() => {
  initializeComponent()
  registerWindowListeners()
})

onUnmounted(() => {
  unregisterWindowListeners()
})

watch(
  () => appState.selectedFilter,
  () => {
    refreshLayers()
  }
)

watch(
  () => appState.selectedCategory,
  () => {
    refreshLayers()
  }
)

watch(
  () => authStore.user?.uid,
  (uid) => {
    appState.refreshUserRatingState(uid ?? null)
  },
  { immediate: true }
)
</script>

<style scoped></style>
