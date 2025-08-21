// types.ts

import type { Ref } from 'vue'
import type { User as FirebaseUser } from 'firebase/auth'
import type * as L from 'leaflet'

export interface LatLng {
  lat: number
  lng: number
}
export interface EmojiRatingProps {
  initialRating: number
  userId: string
  city: string
  lat: number
  lng: number
}

export interface EmojiRatingEmits {
  (event: 'update:rating', rating: number): void
}

export enum FilterType {
  VeryHappy = 'veryHappy',
  Happy = 'happy',
  Sad = 'sad',
  VerySad = 'verySad',
  All = 'all'
}
export type selectedFilterOption = FilterType

// Category selection for city scoring
// Uses the same labels as `ratingCriteria` plus a special 'overall'
export type CategoryType = 'overall' | 'Safety' | 'Cleanliness' | 'Public Transport' | 'Social Life'

export interface AuthResponseData {
  idToken?: string
  localId?: string
  expiresIn?: string
  error?: { message: string }
}
export interface UserAuthState {
  isLoggedIn: Ref<boolean>
  isLogout: Ref<boolean>
  userId: Ref<string | null>
  user: Ref<FirebaseUser | null>
  timer: Ref<NodeJS.Timeout | null>
}
export interface RatingData {
  city: string
  comment: string
  lat: number
  lng: number
  ratings: Record<string, number>
  average: number
  timestamp: number
}

export interface LoginPayload {
  email: string
  password: string
}

export interface SignupPayload {
  name: string
  email: string
  password: string
}

export type MapContainer = Ref<HTMLDivElement | null>
export type MapRef = Ref<L.Map | null>
export type MarkerRef = Ref<L.Marker | null>
export type UserRef = Ref<FirebaseUser | null>

export interface Layers {
  click: L.LayerGroup
  detailed: L.LayerGroup
  average: L.LayerGroup
  highlight: L.FeatureGroup
}

export type SaveUserLocationAndRating = (
  userId: string,
  cityName: string,
  rating: number,
  lat: number,
  lng: number
) => Promise<void>

export interface Rating {
  rating: number
  lat: number
  lng: number
  city: string
}
export interface UserRating {
  userId: string
  city: string
  lat: number
  lng: number
  comment: string
  ratings: Record<string, number>
  average: number
  timestamp: number
}

export interface RatingUpdateData {
  ratings: Record<string, number>
  comment: string
  average: number
}
export interface CityRatings {
  lat: number
  lng: number
  ratings: number[]
}

export interface CityRatingData {
  city: string
  lat: number
  lng: number
  ratings: number[]
}
export interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  duration?: number
  dismissible?: boolean
}
export interface HighlightDetail {
  lat: number
  lng: number
  bbox?: BBox
  polygon?: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>
}
