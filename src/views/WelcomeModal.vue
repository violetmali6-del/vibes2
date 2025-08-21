<!-- WelcomeModal.vue -->
<template>
  <BaseDialog :show="showWelcome" title="Welcome to Vibe Zone 🎉" @close="handleClose">
    <div class="space-y-4">
      <p class="text-base text-gray-800 leading-relaxed">
        Discover what people really feel about their neighborhoods. 🌍 Whether it's peaceful,
        energetic, or full of good vibes every opinion counts!
      </p>

      <p class="text-base text-green-700 font-semibold">
        Share your own vibe and help others make better decisions about where to live. 💬✨
      </p>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import BaseDialog from '@/components/widgets/BaseDialog.vue'

const showWelcome = ref(false)

const handleClose = () => {
  showWelcome.value = false
  localStorage.setItem('welcomeShown', 'true')
}

onMounted(() => {
  const hasSeen = localStorage.getItem('welcomeShown')
  if (!hasSeen) {
    showWelcome.value = true
  }
})
// import { useRoute } from 'vue-router'

// const route = useRoute()
// onMounted(() => {
//   if (route.path === '/' && !localStorage.getItem('welcomeShown')) {
//     show.value = true
//   }
// })
</script>
