<!-- UserLocation.vue -->
<template>
  <div>
    <button
      v-if="appState.userRatedCity"
      type="button"
      class="text-green-900 bg-white hover:bg-gray-100 font-medium rounded-lg text-sm px-3 py-1 flex items-center space-x-1 focus:outline-none focus:ring-2 focus:ring-[#a9cdba]"
      @mouseenter="showTooltip = true"
      @mouseleave="showTooltip = false"
      @focus="showTooltip = true"
      @blur="showTooltip = false"
      @click="goToRatedLocation"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="h-6 w-6"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="4" fill="currentColor" />
        <line x1="12" y1="2" x2="12" y2="6" />
        <line x1="12" y1="18" x2="12" y2="22" />
        <line x1="2" y1="12" x2="6" y2="12" />
        <line x1="18" y1="12" x2="22" y2="12" />
      </svg>
    </button>
    <!-- Tooltip -->
    <div
      v-show="showTooltip"
      class="w-32 absolute bottom-full left-1 transform -translate-x-1/2 mb-3 z-10 flex flex-col items-center"
    >
      <div class="px-3 py-2 text-sm font-medium text-white bg-gray-700 rounded-lg shadow-lg">
        Your Location: {{ appState.userRatedCity }}
      </div>
      <!-- Arrow -->
      <div class="arrow-down"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore'
import { useRouter } from 'vue-router'
import { ref } from 'vue'
import { useAppStateStore } from '@/stores/appStateStore'

const appState = useAppStateStore()

const showTooltip = ref(false)

const authStore = useAuthStore()

const $router = useRouter()
const goToRatedLocation = () => {
  if (!authStore.isLoggedIn) {
    $router.push('/auth')
    return
  }
  if (appState.userCityLat !== null && appState.userCityLng !== null) {
    window.dispatchEvent(
      new CustomEvent('zoom-to-location', {
        detail: {
          lat: appState.userCityLat,
          lng: appState.userCityLng
        }
      })
    )
  }
}
</script>

<style scoped></style>
