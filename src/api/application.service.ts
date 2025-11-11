import { BaseService, ApiResponse } from './base.service'
import { API_ENDPOINTS } from '../config/api.config'

export interface Application {
  id: string
  schoolId: string
  schoolName?: string
  programId?: string
  programName?: string
  childName: string
  childBirthdate: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'WAITLISTED'
  submittedAt: string
  reviewedAt?: string
  reviewNotes?: string
  waitlistPosition?: number
}

export interface SubmitApplicationPayload {
  school_id: string
  program_id?: string
  child_name: string
  child_birthdate: string
  child_id?: string
  parent_id?: string
  documents?: { file_url: string; type?: string }[]
}

export interface UpdateApplicationStatusPayload {
  status: 'APPROVED' | 'REJECTED' | 'WAITLISTED'
  reason?: string
  position?: number
}

class ApplicationService extends BaseService {
  async submitApplication(
    payload: SubmitApplicationPayload
  ): Promise<string> {
    return this.handleRequest(
      this.api.post<ApiResponse<string>>(API_ENDPOINTS.applications, payload),
      'Application submitted successfully'
    )
  }

  async getMyApplications(): Promise<Application[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<Application[]>>(`${API_ENDPOINTS.applications}/mine`)
    )
  }

  async getApplicationById(id: string): Promise<Application> {
    return this.handleRequest(
      this.api.get<ApiResponse<Application>>(
        API_ENDPOINTS.applicationDetail(id)
      )
    )
  }

  async getSchoolApplications(
    schoolId: string,
    status?: string
  ): Promise<Application[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<Application[]>>(
        `${API_ENDPOINTS.applications}/school/${schoolId}`,
        { params: { status } }
      )
    )
  }

  async updateApplicationStatus(
    id: string,
    payload: UpdateApplicationStatusPayload
  ): Promise<void> {
    return this.handleRequest(
      this.api.put(API_ENDPOINTS.applicationStatus(id), payload),
      'Application status updated successfully'
    )
  }

  async uploadDocuments(
    id: string,
    documents: { file_url: string; type?: string }[]
  ): Promise<void> {
    return this.handleRequest(
      this.api.post(`${API_ENDPOINTS.applicationDetail(id)}/documents`, {
        documents,
      }),
      'Documents uploaded successfully'
    )
  }
}

export const applicationService = new ApplicationService()

