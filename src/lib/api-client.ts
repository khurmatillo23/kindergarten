/**
 * Centralized API Client with Token Refresh
 * 
 * Features:
 * - Automatic token refresh on 401
 * - Access token stored in memory
 * - Refresh token stored in httpOnly cookie (or localStorage fallback)
 * - Retry original request after refresh
 * - Graceful error handling
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import { API_CONFIG } from '../config/api.config'

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface RefreshResponse {
  accessToken: string
  refreshToken: string
}

// In-memory token storage (more secure than localStorage for access tokens)
let accessToken: string | null = null
let refreshTokenPromise: Promise<string> | null = null

// Storage keys
const STORAGE_KEYS = {
  REFRESH_TOKEN: 'refresh_token', // Consider httpOnly cookie in production
  USER_ID: 'user_id',
  USER_ROLE: 'user_role',
}

/**
 * Get refresh token from storage
 */
function getRefreshToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
}

/**
 * Store refresh token
 */
function setRefreshToken(token: string | null): void {
  if (token) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token)
  } else {
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
  }
}

/**
 * Get access token from memory
 */
export function getAccessToken(): string | null {
  return accessToken
}

/**
 * Set access token in memory
 */
export function setAccessToken(token: string | null): void {
  accessToken = token
}

/**
 * Clear all tokens
 */
export function clearTokens(): void {
  accessToken = null
  setRefreshToken(null)
  localStorage.removeItem(STORAGE_KEYS.USER_ID)
  localStorage.removeItem(STORAGE_KEYS.USER_ROLE)
}

/**
 * Store tokens after login/refresh
 */
export function storeTokens(tokens: AuthTokens): void {
  setAccessToken(tokens.accessToken)
  setRefreshToken(tokens.refreshToken)
}

/**
 * Refresh access token using refresh token
 */
async function refreshAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken()
  
  if (!refreshToken) {
    throw new Error('No refresh token available')
  }

  try {
    const response = await axios.post<{ data: RefreshResponse }>(
      `${API_CONFIG.baseURL}/auth/refresh`,
      { refreshToken },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )

    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data.data
    
    // Store new tokens
    setAccessToken(newAccessToken)
    setRefreshToken(newRefreshToken)
    
    return newAccessToken
  } catch (error) {
    // Refresh failed - clear tokens and redirect to login
    clearTokens()
    throw error
  }
}

/**
 * Create axios instance with interceptors
 */
export function createApiClient(): AxiosInstance {
  const api = axios.create({
    baseURL: API_CONFIG.baseURL,
    timeout: API_CONFIG.timeout,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  // Request interceptor - Add Authorization header
  api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = getAccessToken()
      
      // Only add Authorization header if token exists
      // Public endpoints should work without token
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }

      // Add X-Request-ID for tracing (if not present)
      if (!config.headers['X-Request-ID']) {
        config.headers['X-Request-ID'] = crypto.randomUUID()
      }

      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  // Response interceptor - Handle 401 with token refresh
  api.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

      // Handle 401 Unauthorized
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true

        // Check if this is a public endpoint (should not require auth)
        const isPublicEndpoint = isPublicPath(originalRequest.url || '')
        if (isPublicEndpoint) {
          // Public endpoint returned 401 - this is unexpected
          return Promise.reject(error)
        }

        try {
          // Ensure only one refresh request at a time
          if (!refreshTokenPromise) {
            refreshTokenPromise = refreshAccessToken()
          }
          
          const newAccessToken = await refreshTokenPromise
          refreshTokenPromise = null

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
          return api(originalRequest)
        } catch (refreshError) {
          // Refresh failed - redirect to login
          refreshTokenPromise = null
          clearTokens()
          
          // Dispatch custom event for auth context to handle
          window.dispatchEvent(new CustomEvent('auth:refresh-failed'))
          
          return Promise.reject(refreshError)
        }
      }

      // Handle other errors
      return Promise.reject(error)
    }
  )

  return api
}

/**
 * Check if path is public (doesn't require authentication)
 */
function isPublicPath(path: string): boolean {
  const publicPaths = [
    '/auth/login',
    '/auth/register',
    '/auth/public-key',
    '/api/public',
    '/schools',
    '/schools/search',
    '/reviews',
    '/actuator/health',
  ]

  return publicPaths.some(publicPath => path.startsWith(publicPath))
}

// Export singleton instance
export const apiClient = createApiClient()

