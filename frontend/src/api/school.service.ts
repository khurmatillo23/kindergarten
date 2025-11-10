import { BaseService, ApiResponse, PagedResult } from './base.service'
import { API_ENDPOINTS } from '../config/api.config'

export interface SchoolListItem {
  id: string
  name: string
  type: 'KINDERGARTEN' | 'SCHOOL'
  city: string
  district: string
  verified: boolean
  featured?: boolean
  searchScore: number
}

export interface SchoolDetail extends SchoolListItem {
  address?: string
  locationLat?: number
  locationLng?: number
  shortDescription?: string
  longDescription?: string
  languages: string[]
  curriculum: string[]
  contactEmail?: string
  contactPhone?: string
  createdAt?: string
  updatedAt?: string
}

export interface Program {
  id: string
  name: string
  ageGroup: string
  description?: string
  durationMonths?: number
  feeMonthly?: number
  currency?: string
}

export interface SearchSchoolsParams {
  page?: number
  size?: number
  city?: string
  district?: string
  curriculum?: string
  language?: string
  verified?: boolean
  lat?: number
  lng?: number
  sort?: string
}

export interface PublicSchoolListItem {
  id: string
  name: string
  address?: string
  city: string
  district: string
  verified: boolean
  featured: boolean
  minMonthlyFee?: number
  maxMonthlyFee?: number
  rating?: number
  reviewsCount?: number
  programTags: string[]
  languages: string[]
  facilities: string[]
  ageGroups: string[]
  thumbnailUrl?: string
  shortDescription?: string
  distanceKm?: number
  locationLat?: number
  locationLng?: number
}

export interface PublicSchoolSummary extends PublicSchoolListItem {}

// Public profile DTOs
export interface PublicSchoolDetails {
  id: string
  name: string
  type?: 'KINDERGARTEN' | 'SCHOOL' | string
  address?: string
  city: string
  district: string
  shortDescription?: string
  thumbnailUrl?: string
  locationLat?: number
  locationLng?: number
  verified: boolean
  featured: boolean
  languages: string[]
  programTags: string[]
}

export interface PublicProgramItem {
  id: string
  name: string
  type?: string
  focus?: string
  ageRange?: string
  durationMonths?: number
  schedule?: string
  feeMonthly?: number
  maxCapacity?: number
}

export interface PublicGroupItem {
  id: string
  name: string
  ageGroup?: string
  capacity?: number
  enrolledCount?: number
  status?: string
  schedule?: string
  assignedTeacherIds?: string[]
}

export interface PublicTeacherItem {
  id: string
  name: string
  photoUrl?: string
  role?: string
  qualifications?: string
  experienceYears?: number
  languages?: string[]
  certifications?: string[]
  bio?: string
}

export interface PublicMediaItem {
  type?: 'image' | 'video' | 'tour360' | string
  url?: string
  description?: string
  createdAt?: string
}

export interface PublicPostItem {
  id: string
  title: string
  content?: string
  createdAt?: string
  thumbnailUrl?: string
  visibility?: string
}

export interface PublicSchoolQueryParams {
  keyword?: string
  city?: string
  district?: string
  programTags?: string[]
  languages?: string[]
  facilities?: string[]
  minFee?: number
  maxFee?: number
  ageMin?: number
  ageMax?: number
  verified?: boolean
  featured?: boolean
  minRating?: number
  minReviews?: number
  lat?: number
  lng?: number
  radiusKm?: number
  sort?: 'relevance' | 'distance' | 'rating' | 'priceAsc' | 'priceDesc' | 'popularity'
  page?: number
  size?: number
}

class SchoolService extends BaseService {
  async searchSchools(
    params: SearchSchoolsParams
  ): Promise<PagedResult<SchoolListItem>> {
    return this.handleRequest(
      this.api.get<ApiResponse<PagedResult<SchoolListItem>>>(
        API_ENDPOINTS.schools,
        { params }
      )
    )
  }

  async getSchoolById(id: string): Promise<SchoolDetail> {
    return this.handleRequest(
      this.api.get<ApiResponse<SchoolDetail>>(API_ENDPOINTS.schoolDetail(id))
    )
  }

  async getSchoolPrograms(schoolId: string): Promise<Program[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<Program[]>>(
        API_ENDPOINTS.schoolPrograms(schoolId)
      )
    )
  }

  async getPublicSchools(params: PublicSchoolQueryParams): Promise<PagedResult<PublicSchoolListItem>> {
    return this.handleRequest(
      this.api.get<ApiResponse<PagedResult<PublicSchoolListItem>>>(API_ENDPOINTS.publicSchools, {
        params: this.serializeArrayParams(params),
      })
    )
  }

  async getPublicSchoolsNearby(params: PublicSchoolQueryParams & { lat: number; lng: number; radiusKm?: number }): Promise<PagedResult<PublicSchoolListItem>> {
    return this.handleRequest(
      this.api.get<ApiResponse<PagedResult<PublicSchoolListItem>>>(API_ENDPOINTS.publicSchoolsNearby, {
        params: this.serializeArrayParams(params),
      })
    )
  }

  async getPublicSchoolSummary(id: string, params?: { lat?: number; lng?: number }): Promise<PublicSchoolSummary> {
    return this.handleRequest(
      this.api.get<ApiResponse<PublicSchoolSummary>>(API_ENDPOINTS.publicSchoolSummary(id), {
        params,
      })
    )
  }

  // Public profile endpoints
  async getPublicSchoolDetails(id: string): Promise<PublicSchoolDetails> {
    return this.handleRequest(
      this.api.get<ApiResponse<PublicSchoolDetails>>(`/api/public/schools/${id}`)
    )
  }

  async getPublicSchoolPrograms(id: string, page = 0, size = 12): Promise<PagedResult<PublicProgramItem>> {
    return this.handleRequest(
      this.api.get<ApiResponse<PagedResult<PublicProgramItem>>>(`/api/public/schools/${id}/programs`, { params: { page, size } })
    )
  }

  async getPublicSchoolGroups(id: string, page = 0, size = 12): Promise<PagedResult<PublicGroupItem>> {
    return this.handleRequest(
      this.api.get<ApiResponse<PagedResult<PublicGroupItem>>>(`/api/public/schools/${id}/groups`, { params: { page, size } })
    )
  }

  async getPublicSchoolTeachers(id: string, page = 0, size = 12): Promise<PagedResult<PublicTeacherItem>> {
    return this.handleRequest(
      this.api.get<ApiResponse<PagedResult<PublicTeacherItem>>>(`/api/public/schools/${id}/teachers`, { params: { page, size } })
    )
  }

  async getPublicSchoolMedia(id: string, page = 0, size = 12): Promise<PagedResult<PublicMediaItem>> {
    return this.handleRequest(
      this.api.get<ApiResponse<PagedResult<PublicMediaItem>>>(`/api/public/schools/${id}/media`, { params: { page, size } })
    )
  }

  async getPublicSchoolPosts(id: string, page = 0, size = 12): Promise<PagedResult<PublicPostItem>> {
    return this.handleRequest(
      this.api.get<ApiResponse<PagedResult<PublicPostItem>>>(`/api/public/schools/${id}/posts`, { params: { page, size } })
    )
  }

  private serializeArrayParams<T extends Record<string, any>>(params: T) {
    if (!params) return params
    const result: Record<string, any> = {}
    Object.entries(params).forEach(([key, value]) => {
      if (value == null) return
      if (Array.isArray(value)) {
        result[key] = value.join(',')
      } else {
        result[key] = value
      }
    })
    return result
  }

  async setFeatured(schoolId: string, featured: boolean): Promise<void> {
    return this.handleRequest(
      this.api.put(`${API_ENDPOINTS.schoolDetail(schoolId)}/featured`, null, {
        params: { featured },
      }),
      `School ${featured ? 'featured' : 'unfeatured'} successfully`
    )
  }
}

export const schoolService = new SchoolService()

