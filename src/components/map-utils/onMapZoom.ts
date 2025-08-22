// onMapZoom.ts
import { getAllUserRatings } from '../rating/ratingsService'
import { createEmojiIcon, addMarkersToLayer, clearLayer, createAggregateIcon } from './markerUtils'
import { getEmojiFromRating, matchFilter, getAverageRating } from '../rating/ratingUtils'
import { useAppStateStore } from '@/stores/appStateStore'
import L from 'leaflet'
import type { MapRef, UserRating, Layers, LatLng, CategoryType } from '@/types/types'
import PopupDisplay from '@/composable/PopupDisplay.vue'
import { mountVueComponent } from '@/utils/mountVueComponent'
import { LOW_MAX_ZOOM, MID_MAX_ZOOM, fetchAggregatesForTiles } from './aggregatesService'
import { getVisibleTilesForBounds, tileToBBox } from './tileUtils'

function createPopupWithVueComponent(rating: UserRating, onRefresh: () => void): HTMLElement {
	return mountVueComponent(PopupDisplay, { rating, onRefresh })
}

export async function onMapZoom(map: MapRef, layers: Layers, center?: LatLng): Promise<void> {
	if (center) {
		map.value.setView([center.lat, center.lng], 13)
	}

	const zoomLevel = map.value.getZoom()
	const userId = localStorage.getItem('userId')
	const { selectedFilter, selectedCategory } = useAppStateStore()

	clearLayer(layers.click)
	clearLayer(layers.detailed)
	clearLayer(layers.average)

	if (zoomLevel <= LOW_MAX_ZOOM) {
		// Low zoom: show aggregates at z=LOW_MAX_ZOOM
		const tiles = getVisibleTilesForBounds(map.value.getBounds(), LOW_MAX_ZOOM)
		const aggs = await fetchAggregatesForTiles(tiles)
		const markers = aggs.map(a => {
			const bbox = a.bbox || tileToBBox(a.x, a.y, a.z)
			const lat = (bbox.minLat + bbox.maxLat) / 2
			const lng = (bbox.minLng + bbox.maxLng) / 2
			return {
				lat,
				lng,
				icon: createAggregateIcon(a.avg, a.count),
				popupContent: `Average: ${a.avg == null ? '—' : a.avg.toFixed(2)} | Count: ${a.count}`
			}
		})
		addMarkersToLayer(layers.average, markers)
		map.value.addLayer(layers.average)
		return
	}

	if (zoomLevel <= MID_MAX_ZOOM) {
		// Mid zoom: show aggregates at z=MID_MAX_ZOOM
		const tiles = getVisibleTilesForBounds(map.value.getBounds(), MID_MAX_ZOOM)
		const aggs = await fetchAggregatesForTiles(tiles)
		const markers = aggs.map(a => {
			const bbox = a.bbox || tileToBBox(a.x, a.y, a.z)
			const lat = (bbox.minLat + bbox.maxLat) / 2
			const lng = (bbox.minLng + bbox.maxLng) / 2
			return {
				lat,
				lng,
				icon: createAggregateIcon(a.avg, a.count),
				popupContent: `Average: ${a.avg == null ? '—' : a.avg.toFixed(2)} | Count: ${a.count}`
			}
		})
		addMarkersToLayer(layers.average, markers)
		map.value.addLayer(layers.average)
		return
	}

	// High zoom: show individual ratings
	const userRatings = await getAllUserRatings()

	const getValueForCategory = (r: UserRating, category: CategoryType): number | null => {
		if (category === 'overall') return r.average
		const val = r.ratings?.[category]
		return typeof val === 'number' ? val : null
	}

	const bounds = map.value.getBounds()
	const cityRatings: { [city: string]: { lat: number; lng: number; ratings: number[] } } = {}
	userRatings.forEach((rating) => {
		const value = getValueForCategory(rating, selectedCategory)
		if (value == null) return
		if (!bounds.contains(L.latLng(rating.lat, rating.lng))) return
		const city = rating.city
		if (!cityRatings[city]) {
			cityRatings[city] = { lat: rating.lat, lng: rating.lng, ratings: [] }
		}
		cityRatings[city].ratings.push(value)
	})

	Object.entries(cityRatings).forEach(([city, { lat, lng, ratings }]) => {
		const averageRating = getAverageRating(ratings)
		if (matchFilter(selectedFilter, averageRating)) {
			const markers = userRatings
				.filter((rating) => rating.city === city && bounds.contains(L.latLng(rating.lat, rating.lng)))
				.map((rating) => {
					const isUserRating = rating.userId === userId
					const value = getValueForCategory(rating, selectedCategory) ?? rating.average
					return {
						lat: rating.lat,
						lng: rating.lng,
						icon: createEmojiIcon(getEmojiFromRating(value), isUserRating),
						popupContent: createPopupWithVueComponent(rating, () => {
							onMapZoom(map, layers)
						})
					}
				})

			addMarkersToLayer(layers.detailed, markers)
		}
	})
	map.value.removeLayer(layers.average)
}
