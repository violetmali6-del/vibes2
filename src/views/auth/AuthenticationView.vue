<!-- src/views/AuthenticationView.vue -->
<template>
  <div class="w-full bg-[#FFF8F1] h-[calc(100vh-3.5rem)] flex items-center justify-center px-6">
    <!-- Session expired notification -->
    <div
      v-if="showSessionExpiredMessage"
      class="fixed top-4 left-1/2 transform -translate-x-1/2 bg-orange-pink border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg shadow-lg z-50"
    >
      <div class="flex items-center">
        <i class="fas fa-exclamation-triangle mr-2"></i>
        <span class="font-semibold">Session Expired</span>
      </div>
      <p class="text-sm mt-1">Your login session has expired. Please log in again to continue.</p>
    </div>

    <base-dialog :show="!!error" title="An error occurred" @close="handleError">
      <p>{{ error }}</p>
    </base-dialog>
    <base-dialog :show="isLoading" title="Authenticating..." fixed>
      <base-spinner></base-spinner>
    </base-dialog>

    <login-form
      :mode="mode"
      :isLoading="isLoading"
      @submit="submitForm"
      @switchMode="switchAuthMode"
    >
    </login-form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseSpinner from '@/components/widgets/BaseSpinner.vue'
import BaseDialog from '@/components/widgets/BaseDialog.vue'
import LoginForm from '@/components/forms/LoginForm.vue'
import { useAuthService } from '@/composable/auth/useAuthService'
import { getFirebaseErrorMessage } from '../../utils/firebaseErrorMessages'

const mode = ref<string>('login')
const isLoading = ref<boolean>(false)
const error = ref<string | null>(null)

const $route = useRoute()
const $router = useRouter()

// Check if session expired
const showSessionExpiredMessage = computed(() => {
  return $route.query.expired === 'true'
})

const { login, signup } = useAuthService()

const submitForm = async (formData: { name?: string; email: string; password: string }) => {
  isLoading.value = true
  error.value = null

  try {
    if (mode.value === 'login') {
      await login(formData.email, formData.password)
    } else {
      await signup(formData.name, formData.email, formData.password)
    }

    const redirectPath = $route.query.redirect || '/'
    const redirectUrl = typeof redirectPath === 'string' ? redirectPath : '/'
    await $router.replace(redirectUrl)
  } catch (err: any) {
    // Log the error for debugging
    console.error('Signup/Login error:', err)
    // Show the actual error message
    error.value = err.message || getFirebaseErrorMessage(err.code)
    isLoading.value = false
  }
}

const switchAuthMode = () => {
  mode.value = mode.value === 'login' ? 'signup' : 'login'
}

const handleError = () => {
  error.value = null
}
</script>

<style scoped></style>
