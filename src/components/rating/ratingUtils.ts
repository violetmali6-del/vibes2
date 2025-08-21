//ratingUtils.ts
// Centralized helpers for mapping numeric ratings to emojis and filters using a quantize approach
import { emojis } from '@/utils/constants'

export function quantizeScore(score: number): number {
  if (!Number.isFinite(score)) return 0
  const clamped = Math.max(1, Math.min(4, score))
  return Math.round(clamped - 1) // 0..3 with midpoints at 1.5, 2.5, 3.5
}

export function getEmojiFromRating(rating: number): string {
  const index = quantizeScore(rating)
  return emojis.value[index] ?? '❓'
}

export function matchFilter(selectedFilter: string, rating: number): boolean {
  if (selectedFilter === 'all') return true
  const bucket = quantizeScore(rating)
  switch (selectedFilter) {
    case 'veryHappy':
      return bucket === 3
    case 'happy':
      return bucket === 2
    case 'sad':
      return bucket === 1
    case 'verySad':
      return bucket === 0
    default:
      console.warn('Unknown filter:', selectedFilter, '- showing all ratings')
      return true
  }
}

export function getAverageRating(ratings: number[]): number | null {
  if (ratings.length === 0) return null
  const sum = ratings.reduce((acc, curr) => acc + curr, 0)
  return sum / ratings.length
}

export function getAverageEmoji(rating: number): string {
  return getEmojiFromRating(rating)
}
