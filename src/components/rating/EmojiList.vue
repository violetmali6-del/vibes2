<!-- EmojiList.vue -->
<template>
  <div class="cursor-pointer">
    <div v-for="criterion in criteria" :key="criterion" class="flex items-center space-x-4 mb-4">
      <p class="w-36 font-medium">{{ criterion }}</p>
      <div class="flex space-x-3">
        <span
          v-for="(emoji, index) in emojis"
          :key="index"
          class="text-[2rem] mx-[5px]"
          :class="{ selected: modelValue?.[criterion] === index + 1 }"
          @click="handleClick(criterion, index + 1)"
        >
          {{ emoji }}
        </span>
      </div>
    </div>

    <textarea
      v-model="localComment"
      placeholder="Optional comment..."
      class="w-full mt-4 p-2 border rounded"
    />

    <button
      type="button"
      class="bg-green-900 border-green-700 px-4 py-2 text-white font-semibold rounded-lg mt-2"
      @click="submitRating"
    >
      Save
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, defineProps, defineEmits } from 'vue'
import { ratingCriteria as criteria } from '@/utils/constants'

const props = defineProps<{
  emojis: string[]
  modelValue?: Record<string, number>
  commentValue?: string
}>()

const emit = defineEmits(['update:modelValue', 'update:commentValue', 'submit-rating'])

const localComment = ref(props.commentValue || '')
watch(
  () => props.commentValue,
  (val) => (localComment.value = val || '')
)

const handleClick = (criterion: string, selectedRating: number) => {
  const updated = { ...(props.modelValue || {}) }
  updated[criterion] = selectedRating
  emit('update:modelValue', updated)
}

const submitRating = () => {
  emit('update:commentValue', localComment.value)
  emit('submit-rating')
}
</script>

<style scoped></style>
