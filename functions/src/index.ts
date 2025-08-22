import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

admin.initializeApp()
const rtdb = admin.database()

type TileKey = string // `${z}_${x}_${y}`

function toRadians(deg: number): number {
	return (deg * Math.PI) / 180
}

function lngLatToTile(lng: number, lat: number, z: number): { x: number; y: number } {
	const latRad = toRadians(lat)
	const n = Math.pow(2, z)
	const x = Math.floor(((lng + 180) / 360) * n)
	const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n)
	return { x, y }
}

function tileToBBox(x: number, y: number, z: number) {
	const n = Math.pow(2, z)
	const lonDegMin = (x / n) * 360 - 180
	const lonDegMax = ((x + 1) / n) * 360 - 180
	const latRadMin = Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n)))
	const latRadMax = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + 1) / n)))
	const latDegMax = (latRadMin * 180) / Math.PI
	const latDegMin = (latRadMax * 180) / Math.PI
	return { minLat: latDegMin, minLng: lonDegMin, maxLat: latDegMax, maxLng: lonDegMax }
}

const ZOOM_LEVELS = [8, 15]

async function applyAggregateDelta(
	z: number,
	x: number,
	y: number,
	deltaCount: number,
	deltaSum: number
): Promise<void> {
	const ref = rtdb.ref(`tile_aggregates/${z}/${x}/${y}`)
	const bbox = tileToBBox(x, y, z)
	await ref.transaction((prev: any) => {
		const p = prev || { count: 0, sum: 0 }
		const nextCount = Math.max(0, (p.count || 0) + deltaCount)
		const nextSum = Math.max(0, (p.sum || 0) + deltaSum)
		const nextAvg = nextCount > 0 ? nextSum / nextCount : null
		return {
			z,
			x,
			y,
			count: nextCount,
			sum: nextSum,
			avg: nextAvg,
			bbox,
			updatedAt: admin.database.ServerValue.TIMESTAMP
		}
	})
}

async function updateAllLevelsForPoint(
	lat: number,
	lng: number,
	deltaCount: number,
	deltaSum: number
): Promise<void> {
	await Promise.all(
		ZOOM_LEVELS.map(async z => {
			const { x, y } = lngLatToTile(lng, lat, z)
			await applyAggregateDelta(z, x, y, deltaCount, deltaSum)
		})
	)
}

export const onRatingCreate = functions.database
	.ref('/ratings/users/{userId}')
	.onCreate(async (snap) => {
		const d = snap.val() as any
		const lat = Number(d.lat)
		const lng = Number(d.lng)
		const score = Number(d.average ?? d.rating ?? 0)
		if (!isFinite(lat) || !isFinite(lng)) return
		await updateAllLevelsForPoint(lat, lng, 1, score)
	})

export const onRatingUpdate = functions.database
	.ref('/ratings/users/{userId}')
	.onUpdate(async (change) => {
		const before = change.before.val() as any
		const after = change.after.val() as any
		const beforeLat = Number(before.lat)
		const beforeLng = Number(before.lng)
		const afterLat = Number(after.lat)
		const afterLng = Number(after.lng)
		const beforeScore = Number(before.average ?? before.rating ?? 0)
		const afterScore = Number(after.average ?? after.rating ?? 0)

		const locationChanged = beforeLat !== afterLat || beforeLng !== afterLng
		const scoreChanged = beforeScore !== afterScore

		if (!locationChanged && !scoreChanged) return

		if (locationChanged) {
			await updateAllLevelsForPoint(beforeLat, beforeLng, -1, -beforeScore)
			await updateAllLevelsForPoint(afterLat, afterLng, 1, afterScore)
		} else if (scoreChanged) {
			const delta = afterScore - beforeScore
			await updateAllLevelsForPoint(afterLat, afterLng, 0, delta)
		}
	})

export const onRatingDelete = functions.database
	.ref('/ratings/users/{userId}')
	.onDelete(async (snap) => {
		const d = snap.val() as any
		const lat = Number(d.lat)
		const lng = Number(d.lng)
		const score = Number(d.average ?? d.rating ?? 0)
		if (!isFinite(lat) || !isFinite(lng)) return
		await updateAllLevelsForPoint(lat, lng, -1, -score)
	})

export const rebuildTileAggregates = functions.https.onRequest(async (req, res) => {
	try {
		const levels = req.query.levels ? String(req.query.levels).split(',').map(s => Number(s.trim())) : ZOOM_LEVELS
		if (req.query.clear === 'true') {
			await rtdb.ref('tile_aggregates').remove()
		}
		const ratingsSnap = await rtdb.ref('ratings/users').once('value')
		const acc = new Map<TileKey, { z: number; x: number; y: number; count: number; sum: number }>()
		ratingsSnap.forEach(child => {
			const d = child.val() as any
			const lat = Number(d.lat)
			const lng = Number(d.lng)
			const score = Number(d.average ?? d.rating ?? 0)
			for (const z of levels) {
				const { x, y } = lngLatToTile(lng, lat, z)
				const key = `${z}_${x}_${y}`
				const prev = acc.get(key) || { z, x, y, count: 0, sum: 0 }
				prev.count += 1
				prev.sum += score
				acc.set(key, prev)
			}
			return false
		})
		const updates: Record<string, any> = {}
		for (const a of acc.values()) {
			const bbox = tileToBBox(a.x, a.y, a.z)
			updates[`tile_aggregates/${a.z}/${a.x}/${a.y}`] = {
				z: a.z,
				x: a.x,
				y: a.y,
				count: a.count,
				sum: a.sum,
				avg: a.count > 0 ? a.sum / a.count : null,
				bbox,
				updatedAt: admin.database.ServerValue.TIMESTAMP
			}
		}
		await rtdb.ref().update(updates)
		res.status(200).json({ ok: true, levels, tiles: Object.keys(updates).length })
	} catch (e: any) {
		console.error(e)
		res.status(500).json({ ok: false, error: e?.message || String(e) })
	}
})

