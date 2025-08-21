//  CityUtils.ts

import { OPENCAGE_API_KEY } from '@/utils/constants'

export async function updateCity(latitude: number, longitude: number): Promise<string> {
  const cityName = await fetchCityName(latitude, longitude)
  return cityName
}

export async function fetchCityName(latitude: number, longitude: number): Promise<string> {
  try {
    const response = await fetch(
      `https://api.opencagedata.com/geocode/v1/json?q=${latitude}+${longitude}&key=${OPENCAGE_API_KEY}`
    )
    const data = await response.json()
    const cityName = data.results[0]?.components.city || 'Unknown City'
    return cityName
  } catch (error: any) {
    console.error('Error fetching city name:', error.message)
    return 'Unknown City'
  }
}
