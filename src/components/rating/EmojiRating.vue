<!-- EmojiRating.vue -->
<template>
  <!-- Show authentication warning if session expired -->
  <div
    v-if="!isAuthenticated"
    class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4"
  >
    <strong>Session Expired!</strong> Your login session has expired. Please log in again to submit
    ratings.
  </div>

  <EmojiList
    v-if="!appState.hasRated && isAuthenticated"
    :emojis="emojis"
    v-model:modelValue="ratings"
    v-model:commentValue="comment"
    @submit-rating="submitRating"
  />

  <div v-if="isLoading" class="flex justify-center mt-5">
    <Spinner />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { database } from '@/firebase/firebaseConfig'
import { ref as dbRef, set, get } from 'firebase/database'
import EmojiList from './EmojiList.vue'
import { emojis } from '@/utils/constants'
import { calculateAverage } from '@/components/rating/calculateAverage'
import Spinner from '../widgets/BaseSpinner.vue'
import { useAppStateStore } from '@/stores/appStateStore'
import { useAuthStore } from '@/stores/authStore'
import { isTokenExpired } from '@/utils/authStorage'
import { ratingCriteria } from '@/utils/constants'

import { useNotification } from '@/composable/useNotification'

const { showWarning, showSuccess } = useNotification()

const appState = useAppStateStore()
const authStore = useAuthStore()

const emit = defineEmits(['refresh'])
const props = defineProps<{
  userId: string
  lat: number
  lng: number
  city: string
}>()

const averageRating = ref<number>(0)
const ratings = ref<Record<string, number>>({})
const comment = ref<string>('')
const isLoading = ref(false)

// Check if user is still authenticated and token is valid
const isAuthenticated = computed(() => {
  return authStore.isLoggedIn && !isTokenExpired()
})

const hasAllRequiredCriteria = () =>
  ratingCriteria.every((key) => typeof ratings.value[key] === 'number')

const submitRating = async () => {
  // Check authentication before submitting
  if (!isAuthenticated.value) {
    showWarning('Session expired', 'Please log in again to submit your rating.')
    return
  }

  if (!hasAllRequiredCriteria()) {
    showWarning('Incomplete rating', 'Please rate all 4 categories before submitting.')
    return
  }

  isLoading.value = true
  averageRating.value = calculateAverage(ratings.value)

  const ratingData = {
    ratings: ratings.value,
    average: averageRating.value,
    comment: comment.value,
    lat: props.lat,
    lng: props.lng,
    city: props.city,
    timestamp: Date.now()
  }

  const userRatingPath = dbRef(database, `ratings/users/${props.userId}`)
  try {
    await set(userRatingPath, ratingData)
    appState.markRated()
    appState.setUserRatedCity(props.city)
    appState.setUserCityLat(props.lat)
    appState.setUserCityLng(props.lng)
    showSuccess('Rating submitted', 'Your rating was saved successfully.')
    emit('refresh')
  } catch (error) {
    console.error('Error saving rating to Firebase:', error)
  } finally {
    isLoading.value = false
  }
}
</script>
