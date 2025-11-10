export type ViewMode = 'list' | 'map'

export interface SchoolFilters {
  keyword?: string
  city?: string
  district?: string
  programTags: string[]
  languages: string[]
  facilities: string[]
  minFee?: number
  maxFee?: number
  ageRange?: [number, number]
  verifiedOnly?: boolean
  featuredOnly?: boolean
  minRating?: number
  minReviews?: number
  lat?: number
  lng?: number
  radiusKm?: number
  sort?: 'relevance' | 'distance' | 'rating' | 'priceAsc' | 'priceDesc' | 'popularity'
}

export const DEFAULT_FILTERS: SchoolFilters = {
  keyword: '',
  city: '',
  district: '',
  programTags: [],
  languages: [],
  facilities: [],
  ageRange: [2, 12],
  minFee: undefined,
  maxFee: undefined,
  verifiedOnly: false,
  featuredOnly: false,
  minRating: undefined,
  minReviews: undefined,
  lat: undefined,
  lng: undefined,
  radiusKm: undefined,
  sort: 'relevance',
}

