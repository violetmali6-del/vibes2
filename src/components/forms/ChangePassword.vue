<!--changePassword.vue-->
<template>
  <div class="flex flex-col w-full h-[calc(100vh-3.5rem)] flex items-center justify-center px-6">
    <div
      class="container mx-auto flex flex-col items-center justify-center mb-10 px-3 text-center mt-20"
    >
      <div class="w-10 h-10 bg-green-900 rounded-full p-2 flex items-center justify-center mb-6">
        <i class="fa-solid fa-key text-white text-2xl cursor-pointer"></i>
      </div>
      <h1 class="text-4xl font-bold text-dark-green-900">Change Your Password</h1>
      <h2 class="text-2xl text-dark-green-900 mt-1">
        Keep your account secure by updating your password regularly.
      </h2>
    </div>

    <base-dialog :show="passwordUpdate" :title="dialogTitle" @close="handleClose">
      <p>{{ dialogMessage }}</p>
    </base-dialog>

    <form
      @submit.prevent="changePassword"
      class="bg-light-yellow p-6 w-full max-w-3xl mx-auto mt-12 rounded-lg shadow-lg"
    >
      <div class="mb-4">
        <label for="currentPassword" class="block text-sm font-medium text-gray-700"
          >Current Password:</label
        >
        <input
          v-model="currentPassword"
          type="password"
          id="currentPassword"
          class="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500"
          required
        />
      </div>
      <div class="mb-4">
        <label for="newPassword" class="block text-sm font-medium text-gray-700"
          >New Password:</label
        >
        <input
          v-model="newPassword"
          type="password"
          id="newPassword"
          class="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500"
          required
        />
      </div>
      <div>
        <button
          type="submit"
          class="bg-green-900 border-green-700 px-4 py-2 text-white font-semibold rounded-lg"
          :disabled="isLoading"
        >
          Change Password
        </button>
      </div>
    </form>

    <div
      v-if="isLoading"
      class="absolute inset-0 z-50 flex justify-center items-center bg-white bg-opacity-70"
    >
      <Spinner />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth'
import BaseDialog from '@/components/widgets/BaseDialog.vue'
import Spinner from '../widgets/BaseSpinner.vue'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()

const currentPassword = ref<string>('')
const newPassword = ref<string>('')
const isLoading = ref<boolean>(false)
const dialogMessage = ref<string>('')
const dialogTitle = ref<string>('')
const passwordUpdate = ref<boolean>(false)

const changePassword = async (): Promise<void> => {
  if (!authStore.user) return
  isLoading.value = true
  try {
    const credential = EmailAuthProvider.credential(
      authStore.user.email || '',
      currentPassword.value
    )

    await reauthenticateWithCredential(authStore.user, credential)

    await updatePassword(authStore.user, newPassword.value)

    dialogTitle.value = 'Password Updated'
    dialogMessage.value = 'Password updated successfully!'
    passwordUpdate.value = true
    currentPassword.value = ''
    newPassword.value = ''
  } catch (error) {
    const errorMessage = (error as Error).message
    console.error('Error changing password:', errorMessage)

    dialogTitle.value = 'Error'
    dialogMessage.value = `Failed to update password: ${errorMessage}`
    passwordUpdate.value = true
  } finally {
    isLoading.value = false
  }
}

const handleClose = (): void => {
  passwordUpdate.value = false
}

defineEmits<{
  close: []
}>()
</script>
