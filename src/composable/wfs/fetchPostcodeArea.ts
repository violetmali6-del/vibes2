// src/composable/wfs/fetchPostcodeArea.ts

export interface WfsConfig {
  baseUrl?: string
  typeName?: string
  propertyName?: string
}

export interface PostcodeAreaResult {
  feature: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon> | null
}

/**
 * Fetch a Dutch PC6 postal code area from a WFS service (PDOK/CBS).
 * Defaults target the CBS PC6 dataset; override config if needed.
 */
export async function fetchPostcodeArea(
  rawPostcode: string,
  config: WfsConfig = {}
): Promise<PostcodeAreaResult> {
  const postcode = rawPostcode.replace(/\s+/g, '').toUpperCase()

  const candidates: Array<Required<WfsConfig>> = [
    {
      baseUrl: 'https://service.pdok.nl/cbs/pc6/2019/wfs',
      typeName: 'cbs:pc6',
      propertyName: 'pc6'
    },
    {
      baseUrl: 'https://service.pdok.nl/cbs/pc6/2020/wfs',
      typeName: 'cbs:pc6',
      propertyName: 'pc6'
    },
    {
      baseUrl: 'https://service.pdok.nl/cbs/gebiedsindelingen/2022/wfs',
      typeName: 'cbs:pc6_2022',
      propertyName: 'pc6'
    },
    {
      baseUrl: 'https://service.pdok.nl/cbs/gebiedsindelingen/2023/wfs',
      typeName: 'cbs:pc6_2023',
      propertyName: 'pc6'
    },
    {
      baseUrl: 'https://service.pdok.nl/cbs/gebiedsindelingen/wfs',
      typeName: 'cbs:pc6',
      propertyName: 'pc6'
    }
  ]

  if (config.baseUrl || config.typeName || config.propertyName) {
    candidates.unshift({
      baseUrl: config.baseUrl ?? 'https://service.pdok.nl/cbs/gebiedsindelingen/wfs',
      typeName: config.typeName ?? 'cbs:pc6',
      propertyName: config.propertyName ?? 'pc6'
    })
  }

  const outputFormats = ['application/json', 'json', 'application/json; subtype=geojson']

  for (const cand of candidates) {
    for (const outputFormat of outputFormats) {
      try {
        const params = new URLSearchParams({
          service: 'WFS',
          version: '2.0.0',
          request: 'GetFeature',
          typeNames: cand.typeName,
          srsName: 'EPSG:4326',
          outputFormat,
          count: '1',
          CQL_FILTER: `${cand.propertyName}='${postcode}'`
        })
        // Also include typeName for servers expecting that key
        params.set('typeName', cand.typeName)

        const url = `${cand.baseUrl}?${params.toString()}`

        const response = await fetch(url, { headers: { Accept: 'application/json' } })
        if (!response.ok) continue

        const geojson = (await response.json()) as GeoJSON.FeatureCollection<
          GeoJSON.Polygon | GeoJSON.MultiPolygon
        >
        const feature = geojson.features?.[0] ?? null
        if (!feature) continue

        return {
          feature: {
            type: 'Feature',
            geometry: feature.geometry,
            properties: feature.properties ?? {}
          }
        }
      } catch (e) {
        continue
      }
    }
  }

  return { feature: null }
}
