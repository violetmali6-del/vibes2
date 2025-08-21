// src/composable/geocodePostalCode.ts
export interface GeocodeResult {
  lat: number
  lng: number
  displayName: string
  bbox?: [number, number, number, number] // [south, west, north, east]
  polygon?: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>
}

/**
 * Geocode a postal code/address using OpenStreetMap Nominatim.
 * Returns centroid, optional bbox, and polygon when available.
 */
export async function geocodePostalCode(
  query: string,
  countryCode = 'nl'
): Promise<GeocodeResult | null> {
  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.searchParams.set('format', 'jsonv2')
  url.searchParams.set('addressdetails', '1')
  url.searchParams.set('countrycodes', countryCode)
  url.searchParams.set('limit', '1')
  url.searchParams.set('polygon_geojson', '1')
  url.searchParams.set('q', query)

  const response = await fetch(url.toString(), {
    headers: {
      'User-Agent': 'VibeZoon/1.0 (contact@example.com)',
      Accept: 'application/json'
    }
  })

  if (!response.ok) {
    throw new Error(`Geocoding failed with status ${response.status}`)
  }

  const data = (await response.json()) as Array<{
    lat: string
    lon: string
    display_name: string
    boundingbox?: [string, string, string, string]
    geojson?: GeoJSON.Polygon | GeoJSON.MultiPolygon
  }>

  if (!Array.isArray(data) || data.length === 0) {
    return null
  }

  const { lat, lon, display_name, boundingbox, geojson } = data[0]

  const result: GeocodeResult = {
    lat: parseFloat(lat),
    lng: parseFloat(lon),
    displayName: display_name
  }

  if (Array.isArray(boundingbox) && boundingbox.length === 4) {
    // south, north, west, east in strings; normalize to [S, W, N, E]
    const south = parseFloat(boundingbox[0])
    const north = parseFloat(boundingbox[1])
    const west = parseFloat(boundingbox[2])
    const east = parseFloat(boundingbox[3])
    result.bbox = [south, west, north, east]
  }

  if (geojson) {
    result.polygon = {
      type: 'Feature',
      geometry: geojson,
      properties: {}
    }
  }

  return result
}
