<!-- GoogleSignInButton.vue -->

<template>
  <base-button
    type="button"
    @click="GoogleSignIn"
    :disabled="isLoading"
    class="btn cursor-pointer"
    mode="flat"
  >
    Login with Google
  </base-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { signInWithGoogle } from '@/components/auth/signInWithGoogle'
import { useAuthService } from '@/composable/auth/useAuthService'

const isLoading = ref<boolean>(false)
const error = ref<string | null>(null)

const { initializeAuth } = useAuthService()

const $route = useRoute()
const $router = useRouter()

const GoogleSignIn = async () => {
  isLoading.value = true
  try {
    await signInWithGoogle()
    await initializeAuth()
    const redirectPath = $route.query.redirect || '/'
    const redirectUrl = typeof redirectPath === 'string' ? redirectPath : '/'
    $router.replace(redirectUrl)
  } catch (err) {
    console.error('Google sign-in failed', err)
    error.value = 'Failed to authenticate with Google, please try again later.'
  }
  isLoading.value = false
}
</script>
