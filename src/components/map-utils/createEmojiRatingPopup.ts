// createEmojiRatingPopup.ts
import EmojiRating from '../rating/EmojiRating.vue'

import type { MapRef, Layers } from '@/types/types'

import { mountVueComponent } from '@/utils/mountVueComponent'

export async function createEmojiRatingPopup(
  userId: string,
  city: string,
  lat: number,
  lng: number,
  map: MapRef,
  onMapZoom: (map: MapRef, layers: Layers, center?: { lat: number; lng: number }) => void,
  layers: Layers
): Promise<HTMLElement> {
  if (!userId) return document.createElement('div')

  return mountVueComponent(EmojiRating, {
    initialRating: 0,
    userId,
    city,
    lat: lat,
    lng: lng,
    onRefresh: () => {
      onMapZoom(map, layers, {
        lat: lat,
        lng: lng
      })
    }
  })
}
