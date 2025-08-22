// tileUtils.ts

export type TileCoords = { x: number; y: number; z: number }

function toRadians(deg: number): number {
	return (deg * Math.PI) / 180
}

export function lngLatToTile(lng: number, lat: number, z: number): { x: number; y: number } {
	const latRad = toRadians(lat)
	const n = Math.pow(2, z)
	const x = Math.floor(((lng + 180) / 360) * n)
	const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n)
	return { x, y }
}

export function tileToBBox(x: number, y: number, z: number) {
	const n = Math.pow(2, z)
	const lonDegMin = (x / n) * 360 - 180
	const lonDegMax = ((x + 1) / n) * 360 - 180
	const latRadMin = Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n)))
	const latRadMax = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + 1) / n)))
	const latDegMax = (latRadMin * 180) / Math.PI
	const latDegMin = (latRadMax * 180) / Math.PI
	return { minLat: latDegMin, minLng: lonDegMin, maxLat: latDegMax, maxLng: lonDegMax }
}

export function getVisibleTilesForBounds(bounds: any, z: number): TileCoords[] {
	const sw = bounds.getSouthWest()
	const ne = bounds.getNorthEast()
	const t1 = lngLatToTile(sw.lng, sw.lat, z)
	const t2 = lngLatToTile(ne.lng, ne.lat, z)
	const xMin = Math.min(t1.x, t2.x)
	const xMax = Math.max(t1.x, t2.x)
	const yMin = Math.min(t1.y, t2.y)
	const yMax = Math.max(t1.y, t2.y)
	const tiles: TileCoords[] = []
	for (let x = xMin; x <= xMax; x++) {
		for (let y = yMin; y <= yMax; y++) {
			tiles.push({ x, y, z })
		}
	}
	return tiles
}