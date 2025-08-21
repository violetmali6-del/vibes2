<!-- Layout -->
<template>
  <div class="flex">
    <router-link
      to="/"
      class="hidden md:flex fixed top-4 right-8 flex flex-col items-center text-green-900 space-y-1 z-50"
    >
      <i class="fa-solid fa-face-laugh-beam text-4xl"></i>
      <span class="text-xs font-bold">Vibe Zone</span>
    </router-link>

    <MenuSidebar class="hidden md:flex" />

    <MobileMenu class="flex md:hidden" />

    <div class="flex-1 md:ml-12">
      <RouterView />
    </div>

    <Footer class="hidden md:block" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import MenuSidebar from '@/components/navigation/MenuSidebar.vue'
import MobileMenu from '@/components/navigation/MobileMenu.vue'

import Footer from '@/components/layout/Footer.vue'

const isDesktop = ref(window.innerWidth >= 768)

const onResize = () => {
  isDesktop.value = window.innerWidth >= 768
}

onMounted(() => {
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
})
</script>
