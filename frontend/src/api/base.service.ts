import { AxiosError, AxiosInstance } from 'axios'
import { apiClient } from '../lib/api-client'
import toast from 'react-hot-toast'

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface PagedResult<T> {
  items: T[]
  page: number
  size: number
  total: number
  hasMore?: boolean
}

export class BaseService {
  protected api: AxiosInstance

  constructor() {
    // Use centralized API client with token refresh
    this.api = apiClient
  }

  protected handleError(error: AxiosError<ApiResponse<any>>) {
    if (error.response) {
      // Server responded with error
      const message = error.response.data?.message || 'An error occurred'
      const status = error.response.status
      
      console.error('API Error:', message, status)
      
      // Handle specific status codes
      if (status === 401) {
        // 401 is handled by API client interceptor (token refresh)
        // Don't show toast here - will be handled by auth context
        return
      } else if (status === 403) {
        toast.error('You do not have permission to perform this action.')
      } else if (status === 404) {
        toast.error('Resource not found.')
      } else if (status >= 500) {
        toast.error('Server error. Please try again later.')
      } else {
        toast.error(message)
      }
    } else if (error.request) {
      // Request made but no response (network error)
      console.error('Network Error:', error.message)
      toast.error('Network error. Please check your connection.')
    } else {
      // Something else happened
      console.error('Error:', error.message)
      toast.error('An unexpected error occurred')
    }
  }

  protected async handleRequest<T>(
    request: Promise<any>,
    successMessage?: string
  ): Promise<T> {
    try {
      const response = await request
      if (successMessage) {
        toast.success(successMessage)
      }
      return response.data.data
    } catch (error) {
      this.handleError(error as AxiosError<ApiResponse<any>>)
      throw error
    }
  }
}

