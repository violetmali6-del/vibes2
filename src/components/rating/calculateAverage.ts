//userAverageRating.ts

export function calculateAverage(ratings: Record<string, number>): number {
  const values = Object.values(ratings ?? {})
  if (values.length === 0) return 0
  const sum = values.reduce((acc, curr) => acc + curr, 0)
  return sum / values.length
}
