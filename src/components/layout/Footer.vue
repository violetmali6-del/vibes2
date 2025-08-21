<template>
  <footer
    class="fixed bottom-[0] left-12 text-center max-w-xs z-50"
    style="background-color: rgba(255, 255, 255, 0.8)"
  >
    <a href="mailto:mohammadi.sut@gmail.com" class="text-[#e16120]">
      <p class="text-[#0078A8] text-xs">
        &copy; {{ currentYear }} Ava Mohammadi. All rights reserved.
      </p></a
    >
  </footer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const currentYear = ref<number>(new Date().getFullYear())

onMounted(() => {
  currentYear.value = new Date().getFullYear()
})
</script>

<script lang="ts">
export default {
  name: 'AppFooter'
}
</script>
