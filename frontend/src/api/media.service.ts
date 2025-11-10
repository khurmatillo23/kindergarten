import { BaseService, ApiResponse } from './base.service'
import { API_ENDPOINTS } from '../config/api.config'

export interface MediaFile {
  id: string
  fileUrl: string
  thumbnailUrl?: string
  filename?: string
  mimeType?: string
  type?: 'IMAGE' | 'VIDEO' | 'DOCUMENT'
  approved: boolean
  uploadedAt?: string
  ownerId?: string
  ownerType?: 'SCHOOL' | 'CHILD' | 'APPLICATION' | 'SYSTEM' | 'PARENT'
}

export type OwnerType = 'SCHOOL' | 'CHILD' | 'APPLICATION' | 'SYSTEM' | 'PARENT'

class MediaService extends BaseService {
  async uploadFile(
    ownerId: string,
    ownerType: OwnerType,
    file: File,
    background = false
  ): Promise<MediaFile> {
    const formData = new FormData()
    formData.append('ownerId', ownerId)
    formData.append('ownerType', ownerType === 'PARENT' ? 'CHILD' : ownerType)
    formData.append('file', file)
    formData.append('background', background.toString())

    return this.handleRequest(
      this.api.post<ApiResponse<MediaFile>>(API_ENDPOINTS.mediaUpload, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
      'File uploaded successfully'
    )
  }

  async getMediaFiles(ownerId: string, ownerType: OwnerType): Promise<MediaFile[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<MediaFile[]>>(API_ENDPOINTS.mediaList, {
        params: { ownerId, ownerType: ownerType === 'PARENT' ? 'CHILD' : ownerType },
      })
    )
  }

  async getSchoolMedia(schoolId: string): Promise<MediaFile[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<MediaFile[]>>(`/media/schools/${schoolId}/media`)
    )
  }

  async approveMedia(mediaId: string): Promise<MediaFile> {
    return this.handleRequest(
      this.api.put<ApiResponse<MediaFile>>(`/media/${mediaId}/approve`),
      'Media approved successfully'
    )
  }

  async rejectMedia(mediaId: string): Promise<void> {
    return this.handleRequest(
      this.api.put<ApiResponse<void>>(`/media/${mediaId}/reject`),
      'Media rejected and removed'
    )
  }
}

export const mediaService = new MediaService()

