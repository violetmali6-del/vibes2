<template>
  <div class="fixed top-4 right-4 z-50 space-y-2">
    <TransitionGroup name="notification" tag="div">
      <div
        v-for="notification in notifications"
        :key="notification.id"
        class="notification-item bg-white border rounded-lg shadow-lg p-4 max-w-sm"
        :class="getNotificationClasses(notification.type)"
      >
        <div class="flex items-start">
          <div class="ml-3 flex-1">
            <h4 class="text-sm font-medium">{{ notification.title }}</h4>
            <p class="text-sm mt-1">{{ notification.message }}</p>
          </div>
          <div v-if="notification.dismissible" class="ml-4 flex-shrink-0">
            <button
              @click="remove(notification.id)"
              class="inline-flex text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clip-rule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { useNotification } from '@/composable/useNotification'
import type { Notification } from '@/composable/useNotification'

const { notifications, remove } = useNotification()

function getNotificationClasses(type: Notification['type']) {
  const baseClasses = 'border-l-4'

  switch (type) {
    case 'info':
      return `${baseClasses} border-blue-400 bg-blue-50`
    case 'success':
      return `${baseClasses} border-green-400 bg-green-50`
    case 'warning':
      return `${baseClasses} border-yellow-400 bg-yellow-50`
    case 'error':
      return `${baseClasses} border-red-400 bg-red-50`
    default:
      return `${baseClasses} border-gray-400 bg-gray-50`
  }
}
</script>

<style scoped></style>
