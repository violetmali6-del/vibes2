<!-- EmojiDisplay.vue -->
<template>
  <div>
    <div v-for="criterion in criteria" :key="criterion" class="flex items-center space-x-4 mb-4">
      <p class="w-36 font-medium">{{ criterion }}</p>
      <div class="flex space-x-3">
        <span
          v-for="(emoji, index) in emojis"
          :key="index"
          class="text-[2rem] mx-[5px]"
          :class="{ selected: modelValue?.[criterion] === index + 1 }"
        >
          {{ emoji }}
        </span>
      </div>
    </div>

    <p class="font-semibold mt-6" v-if="averageRating && averageRating > 0">
      Average Rating for {{ city }}:
      <span class="text-purple-700 font-bold text-xl">
        {{ averageRating?.toFixed(1) }}
      </span>
      <span class="text-2xl ml-2">
        {{ getEmojiFromRating(averageRating) }}
      </span>
    </p>

    <div
      v-if="commentValue"
      class="mt-4 p-2 bg-gray-10 border border-gray-300 border-opacity-30 rounded text-sm text-gray-700 whitespace-pre-wrap"
    >
      <label class="font-semibold">Comment:</label>
      <p>{{ commentValue }}</p>
    </div>

    <div v-if="showControls" class="flex justify-end gap-4 mt-6">
      <button
        class="bg-dark-green-900 hover:bg-light-green text-white px-4 py-2 rounded"
        @click="$emit('edit')"
      >
        Edit
      </button>
      <button
        class="bg-red-500 hover:bg-orange-pink text-white px-4 py-2 rounded"
        @click="$emit('delete')"
      >
        Delete
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { emojis } from '@/utils/constants'
import { ratingCriteria as criteria } from '@/utils/constants'
import { getEmojiFromRating } from '@/components/rating/ratingUtils'

const props = defineProps<{
  modelValue?: Record<string, number>
  commentValue?: string
  averageRating?: number
  city?: string
  showControls?: boolean
}>()
</script>

<style scoped></style>
