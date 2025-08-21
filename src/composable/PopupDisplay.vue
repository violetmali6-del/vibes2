<!-- PopupDisplay.vue -->

<template>
  <div>
    <base-dialog
      v-if="showConfirmDelete"
      :show="showConfirmDelete"
      title="Delete rating?"
      @close="showConfirmDelete = false"
    >
      <p>Are you sure you want to delete this rating? This action cannot be undone.</p>
      <template #actions>
        <BaseButton @click="showConfirmDelete = false">Cancel</BaseButton>
        <BaseButton mode="flat" @click="proceedDelete">Delete</BaseButton>
      </template>
    </base-dialog>

    <div v-if="isLoading" class="flex justify-center my-4">
      <Spinner />
    </div>

    <div v-else>
      <div v-if="isCurrentUserRating">
        <EditRating
          v-show="isEditing"
          :initialRatings="rating.ratings"
          :initialComment="rating.comment"
          :city="rating.city"
          @update="handleUpdate"
          @cancel="isEditing = false"
        />

        <EmojiDisplay
          v-show="!isEditing && !showConfirmDelete"
          :modelValue="rating.ratings"
          :commentValue="rating.comment"
          :averageRating="rating.average"
          :city="rating.city"
          :showControls="true"
          @edit="isEditing = true"
          @delete="confirmDelete"
        />
      </div>

      <EmojiDisplay
        v-else
        :modelValue="rating.ratings"
        :commentValue="rating.comment"
        :averageRating="rating.average"
        :city="rating.city"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import EditRating from '@/components/rating/EditRating.vue'
import EmojiDisplay from '@/components/rating/EmojiDisplay.vue'
import Spinner from '@/components/widgets/BaseSpinner.vue'
import BaseDialog from '@/components/widgets/BaseDialog.vue'
import BaseButton from '@/components/widgets/BaseButton.vue'
import { deleteUserRating } from '@/components/rating/ratingsService'
import { useAuthStore } from '@/stores/authStore'
import { ref, computed } from 'vue'
import type { UserRating } from '@/types/types'
import { useAppStateStore } from '@/stores/appStateStore'
import { useNotification } from '@/composable/useNotification'

const { showSuccess } = useNotification()
const appState = useAppStateStore()

const props = defineProps<{ rating: UserRating }>()
const emit = defineEmits(['refresh'])

const { user } = useAuthStore()
const isCurrentUserRating = computed(() => props.rating.userId === user?.uid)
const isEditing = ref(false)
const isLoading = ref(false)
const showConfirmDelete = ref(false)

const handleUpdate = () => {
  isEditing.value = false
  emit('refresh')
}

const confirmDelete = () => {
  if (!user.uid || !props.rating.city) return
  showConfirmDelete.value = true
}

const proceedDelete = async () => {
  if (!user.uid || !props.rating.city) return
  try {
    isLoading.value = true
    await deleteUserRating(user.uid)
    showConfirmDelete.value = false
    showSuccess('Rating Deleted', 'Your rating was successfully deleted.')

    appState.enablePopup()
    emit('refresh')
  } catch (error) {
    console.error('Error deleting rating:', error)
  } finally {
    isLoading.value = false
  }
}
</script>
