import L from 'leaflet'
import { getEmojiFromRating } from '@/components/rating/ratingUtils'

export function addMarkersToLayer(
  layer: L.LayerGroup,
  markers: { lat: number; lng: number; icon: L.DivIcon; popupContent: string | HTMLElement }[]
): void {
  markers.forEach(({ lat, lng, icon, popupContent }) => {
    const marker = L.marker([lat, lng], { icon })
    marker.bindPopup(popupContent as any)
    layer.addLayer(marker)
  })
}

export function clearLayer(layer: L.LayerGroup): void {
  layer.clearLayers()
}

export function createEmojiIcon(emoji: string, isUserRating = false): L.DivIcon {
  return L.divIcon({
    className: 'emoji-marker',
    html: `
      <div class="relative flex items-center justify-center w-[30px] h-[30px] rounded-full  text-[20px] ${isUserRating ? 'animate-ping-shadow' : ''}">
        ${emoji}
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  })
}

export function createAverageEmojiIcon(averageRating: number): L.DivIcon {
  const emoji = getEmojiFromRating(averageRating)
  return L.divIcon({
    html: `<span style="font-size: 2rem;">${emoji}</span>`,
    className: 'emoji-icon'
  })
}
