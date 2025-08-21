<!-- FilterComponent.vue -->
<template>
  <div class="flex gap-2 items-center">
    <select
      id="category"
      v-model="selectedCategory"
      @change="applyCategory"
      class="border border-gray-300 p-2 rounded-xl text-green-900 font-semibold focus:outline-none focus:ring-2 focus:ring--green-900 bg-gray-100 z-[9999]"
    >
      <option value="overall">Overall</option>
      <option value="Safety">Safety</option>
      <option value="Cleanliness">Cleanliness</option>
      <option value="Public Transport">Public Transport</option>
      <option value="Social Life">Social Life</option>
    </select>

    <select
      id="mood"
      v-model="selectedMood"
      @change="applyMood"
      class="border border-gray-300 p-2 rounded-xl text-green-900 font-semibold focus:outline-none focus:ring-2 focus:ring--green-900 bg-gray-100 z-[9999]"
    >
      <option value="all">All moods</option>
      <option value="veryHappy">Very Happy 😍</option>
      <option value="happy">Happy 🙂</option>
      <option value="sad">Sad 🙁</option>
      <option value="verySad">Very Sad 😡</option>
    </select>
  </div>
</template>

<script lang="ts" setup>
import { ref, defineEmits } from 'vue'
import { FilterType, type CategoryType } from '@/types/types'

const selectedMood = ref<FilterType>(FilterType.All)
const selectedCategory = ref<CategoryType>('overall')
const emit = defineEmits(['moodChanged', 'categoryChanged'])

const applyMood = () => {
  if (Object.values(FilterType).includes(selectedMood.value as FilterType)) {
    emit('moodChanged', selectedMood.value)
  }
}

const applyCategory = () => {
  emit('categoryChanged', selectedCategory.value)
}
</script>
