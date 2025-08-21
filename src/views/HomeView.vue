<!-- HomeView.vue -->

<template>
  <WelcomeModal />
  <div class="w-full relative z-10">
    <TheMap />
  </div>
</template>

<script setup lang="ts">
import TheMap from '@/components/map-utils/TheMap.vue'
import WelcomeModal from './WelcomeModal.vue'
import { onMounted } from 'vue'
import { useAppStateStore } from '@/stores/appStateStore'
import { FilterType } from '@/types/types'

const appState = useAppStateStore()

onMounted(() => {
  appState.setSelectedFilter(FilterType.All)
})
</script>
