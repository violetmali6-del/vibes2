<template>
  <Layout />
  <NotificationContainer />
</template>

<script setup lang="ts">
import Layout from '@/components/layout/Layout.vue'
import NotificationContainer from '@/components/widgets/NotificationContainer.vue'
import { useAuthService } from '@/composable/auth/useAuthService'
import { onMounted } from 'vue'

const { initializeAuth } = useAuthService()

onMounted(() => {
  initializeAuth()
})
</script>

<style scoped></style>
