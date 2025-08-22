// aggregatesService.ts
import { get, ref as dbRef } from 'firebase/database'
import { database } from '@/firebase/firebaseConfig'
import type { TileCoords } from './tileUtils'

export const LOW_MAX_ZOOM = 8
export const MID_MAX_ZOOM = 15

export type TileAggregate = {
	z: number
	x: number
	y: number
	count: number
	sum: number
	avg: number | null
	bbox?: { minLat: number; minLng: number; maxLat: number; maxLng: number }
}

export async function fetchTileAggregate(z: number, x: number, y: number): Promise<TileAggregate | null> {
	const snap = await get(dbRef(database, `tile_aggregates/${z}/${x}/${y}`))
	if (!snap.exists()) return null
	const d = snap.val()
	return { z, x, y, count: d.count || 0, sum: d.sum || 0, avg: d.avg ?? null, bbox: d.bbox }
}

export async function fetchAggregatesForTiles(tiles: TileCoords[]): Promise<TileAggregate[]> {
	const promises = tiles.map(t => fetchTileAggregate(t.z, t.x, t.y))
	const results = await Promise.all(promises)
	return results.filter((r): r is TileAggregate => !!r)
}