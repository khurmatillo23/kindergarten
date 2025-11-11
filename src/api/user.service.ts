import { BaseService, ApiResponse } from './base.service'
import { API_ENDPOINTS } from '../config/api.config'

export interface Child {
  id: string
  parentId: string
  name: string
  birthdate: string
  gender?: string
  educationStage?: string
  interests?: string[]
  createdAt: string
}

export interface CreateChildPayload {
  parent_id: string
  name: string
  birthdate: string
  gender?: string
  education_stage?: string
  interests?: string[]
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  userId: string
  name?: string
  role?: string
}

class UserService extends BaseService {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    return this.handleRequest(
      this.api.post<ApiResponse<LoginResponse>>(API_ENDPOINTS.authLogin, payload),
      'Login successful'
    )
  }

  async getChildren(parentId: string): Promise<Child[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<Child[]>>(API_ENDPOINTS.children, {
        params: { parent_id: parentId },
      })
    )
  }

  async createChild(payload: CreateChildPayload): Promise<string> {
    return this.handleRequest(
      this.api.post<ApiResponse<string>>(API_ENDPOINTS.children, payload),
      'Child profile created successfully'
    )
  }

  async updateChild(id: string, payload: Partial<CreateChildPayload>): Promise<void> {
    return this.handleRequest(
      this.api.put(API_ENDPOINTS.childDetail(id), payload),
      'Child profile updated successfully'
    )
  }

  async deleteChild(id: string): Promise<void> {
    return this.handleRequest(
      this.api.delete(API_ENDPOINTS.childDetail(id)),
      'Child profile deleted successfully'
    )
  }
}

export const userService = new UserService()

