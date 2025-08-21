<!-- EditRating.vue -->
<template>
  <div class="flex flex-col w-full min-h-[60vh] items-center justify-center px-1">
    <div v-if="isLoading" class="flex justify-center mt-5">
      <Spinner />
    </div>

    <div
      v-if="!isAuthenticated"
      class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 w-full"
    >
      <strong>Session Expired!</strong> Your login session has expired. Please log in again to edit
      ratings.
    </div>

    <div v-else-if="ratingData" class="rounded-2xl p-2 w-full">
      <EmojiList
        v-if="isAuthenticated"
        :emojis="emojis"
        v-model:modelValue="localRatings"
        v-model:commentValue="localComment"
        @submit-rating="handleSubmit"
      />

      <div class="flex justify-end -mt-8">
        <button
          type="button"
          class="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
          @click="emitCancel"
        >
          Cancel
        </button>
      </div>

      <div class="mt-6 text-dark-green-900 text-center">
        <p class="font-semibold text-lg">
          Your average rating for {{ ratingData.city }}:
          <span class="text-purple-700 font-bold text-2xl">
            {{ ratingData.average.toFixed(1) }}
          </span>
          <span class="text-3xl ml-2">
            {{ getEmojiFromRating(ratingData.average) }}
          </span>
        </p>
      </div>
    </div>

    <h3
      v-else
      class="bg-light-yellow text-dark-green-900 p-3 mt-5 w-1/2 mx-auto border border-gray-200 rounded-lg text-center"
    >
      No rating submitted yet.
    </h3>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import Spinner from '../widgets/BaseSpinner.vue'
import EmojiList from '@/components/rating/EmojiList.vue'
import { calculateAverage } from '@/components/rating/calculateAverage'
import { getUserRating, updateUserRating } from './ratingsService'
import { emojis } from '@/utils/constants'
import { useAuthStore } from '@/stores/authStore'
import { useAppStateStore } from '@/stores/appStateStore'
import { isTokenExpired } from '@/utils/authStorage'
import type { UserRating } from '@/types/types'
import { useNotification } from '@/composable/useNotification'
import { getEmojiFromRating } from '@/components/rating/ratingUtils'

const { showWarning, showSuccess } = useNotification()

const appState = useAppStateStore()
const authStore = useAuthStore()

const props = defineProps<{
  initialRatings?: Record<string, number>
  initialComment?: string
  city?: string
}>()

const emit = defineEmits<{
  (e: 'update'): void
  (e: 'cancel'): void
}>()

const { user } = authStore

// Check if user is still authenticated and token is valid
const isAuthenticated = computed(() => {
  return authStore.isLoggedIn && !isTokenExpired()
})

const ratingData = ref<UserRating | null>(null)
const isLoading = ref(false)
const ratingUpdate = ref(false)

const localRatings = ref({ ...props.initialRatings })
const localComment = ref(props.initialComment || '')

const fetchUserRating = async () => {
  if (!user.uid || !props.city) return
  isLoading.value = true
  try {
    const userRating = await getUserRating(user.uid)
    if (userRating) {
      ratingData.value = userRating
      localRatings.value = { ...userRating.ratings }
      localComment.value = userRating.comment
    }
  } catch (error) {
    console.error('Failed to load user rating:', error)
  } finally {
    isLoading.value = false
  }
}

const handleSubmit = async () => {
  // Check authentication before submitting
  if (!isAuthenticated.value) {
    showWarning('Session expired', 'Please log in again to update your rating.')
    return
  }

  if (!user.uid || !props.city) return

  const average = calculateAverage(localRatings.value)

  await updateUserRating(user.uid, {
    ratings: localRatings.value,
    comment: localComment.value,
    average
  })

  await fetchUserRating()
  appState.setUserRatedCity(props.city || null)
  ratingUpdate.value = true
  showSuccess('Rating Updated', 'Your rating was successfully updated.')
  emit('update')
}

const emitCancel = () => emit('cancel')

onMounted(fetchUserRating)
</script>
