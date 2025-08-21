// constants.ts
import { ref } from 'vue'
export const FIREBASE_API_KEY = 'AIzaSyBnrtJqRBHYghJHBfbdVmH8YjTSuOa9YEg'
export const OPENCAGE_API_KEY = '88cfd8dd8c224e7db83700dde47b1291'

export const emojis = ref<string[]>(['😡', '☹️', '😊', '😍'])
export const ratingCriteria = ['Safety', 'Cleanliness', 'Public Transport', 'Social Life'] as const
