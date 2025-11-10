import { BaseService, ApiResponse } from './base.service'

export interface TourHotspot {
  id: string
  targetNodeId?: string
  x: number // longitude in radians
  y: number // latitude in radians
  description?: string
  label?: string
}

export interface TourNode {
  id: string
  imageUrl: string
  title?: string
  description?: string
  displayOrder?: number
  hotspots?: TourHotspot[]
}

export interface Tour {
  schoolId: string
  nodes: TourNode[]
}

export interface CreateTourRequest {
  nodes: Array<{
    imageUrl: string
    title?: string
    description?: string
    displayOrder?: number
    hotspots?: Array<{
      targetNodeId?: string
      x: number
      y: number
      description?: string
      label?: string
    }>
  }>
}

class TourService extends BaseService {
  async getTour(schoolId: string): Promise<Tour | null> {
    try {
      return await this.handleRequest(
        this.api.get<ApiResponse<Tour>>(`/schools/${schoolId}/360tour`)
      )
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null
      }
      throw error
    }
  }

  async createTour(schoolId: string, request: CreateTourRequest): Promise<Tour> {
    return this.handleRequest(
      this.api.post<ApiResponse<Tour>>(`/schools/${schoolId}/360tour`, request),
      '360 tour created successfully'
    )
  }
}

export const tourService = new TourService()

