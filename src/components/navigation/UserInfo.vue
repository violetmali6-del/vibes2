<!-- UserInfo.vue -->
<template>
  <div class="flex items-center space-x-2">
    <div class="w-10 h-10 bg-green-900 rounded-full p-2 flex items-center justify-center">
      <i class="fa-solid fa-user text-white text-xl"></i>
    </div>
    <span v-if="props.username" class="cursor-pointer text-green-900">{{ props.username }}</span>
  </div>
</template>

<script setup lang="ts">
interface Props {
  username?: string
}

const props = defineProps<Props>()
</script>
