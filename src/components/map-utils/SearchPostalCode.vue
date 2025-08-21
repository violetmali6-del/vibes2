<!-- SearchPostalCode.vue -->
<template>
  <div class="bg-white/90 backdrop-blur rounded shadow p-2 w-72">
    <form @submit.prevent="onSubmit" class="flex gap-2 items-center">
      <input
        v-model="query"
        type="text"
        inputmode="text"
        autocomplete="postal-code"
        placeholder="Enter postal code or street name"
        class="w-full border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
      />
      <button
        type="submit"
        class="px-3 py-1 rounded bg-light-green-600 text-white disabled:opacity-50"
        :disabled="loading"
        aria-label="Search"
        title="Search"
      >
        {{ loading ? '...' : 'Go' }}
      </button>
    </form>
    <p v-if="error" class="text-red-600 text-xs mt-1">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { fetchPostcodeArea } from '@/composable/wfs/fetchPostcodeArea'
import { geocodePostalCode } from '@/composable/geocodePostalCode'

const query = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

async function onSubmit() {
  error.value = null
  const trimmed = query.value.trim()
  if (!trimmed) {
    error.value = 'Please enter a postal code or address.'
    return
  }

  loading.value = true
  try {
    const { feature } = await fetchPostcodeArea(trimmed)
    if (feature) {
      window.dispatchEvent(
        new CustomEvent('highlight-area', {
          detail: { polygon: feature }
        })
      )
      return
    }

    // Fallback to Nominatim polygon/bbox
    const nom = await geocodePostalCode(`${trimmed} Netherlands`, 'nl')
    if (nom?.polygon) {
      window.dispatchEvent(
        new CustomEvent('highlight-area', {
          detail: { polygon: nom.polygon }
        })
      )
      return
    }
    if (nom?.bbox) {
      window.dispatchEvent(
        new CustomEvent('highlight-area', {
          detail: { lat: nom.lat, lng: nom.lng, bbox: nom.bbox }
        })
      )
      return
    }
    error.value = 'No place found for this address.'
  } catch (err) {
    error.value = 'Search failed. Try again.'
  } finally {
    loading.value = false
  }
}
</script>
