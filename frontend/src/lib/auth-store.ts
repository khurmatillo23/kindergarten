/**
 * Auth Store - Manages authentication state
 * 
 * Separates concerns:
 * - Token management (access token in memory, refresh token in storage)
 * - User state (userId, role, etc.)
 * - Auth events (login, logout, token refresh)
 */

import { storeTokens, clearTokens, setAccessToken } from './api-client'

export interface User {
  id: string
  role: 'PARENT' | 'SCHOOL_ADMIN' | 'PLATFORM_ADMIN'
  name?: string
  email?: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

// Event listeners for auth state changes
type AuthListener = (state: AuthState) => void
const listeners: Set<AuthListener> = new Set()

let authState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
}

/**
 * Get current auth state
 */
export function getAuthState(): AuthState {
  return { ...authState }
}

/**
 * Set auth state and notify listeners
 */
function setAuthState(state: Partial<AuthState>) {
  authState = { ...authState, ...state }
  listeners.forEach(listener => listener({ ...authState }))
}

/**
 * Subscribe to auth state changes
 */
export function subscribeAuth(listener: AuthListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Initialize auth state from storage
 */
export function initializeAuth(): void {
  setAuthState({ isLoading: true })
  
  try {
    const userId = localStorage.getItem('user_id')
    const userRole = localStorage.getItem('user_role') as User['role'] | null
    const userName = localStorage.getItem('user_name')
    const userEmail = localStorage.getItem('user_email')
    const refreshToken = localStorage.getItem('refresh_token')

    if (userId && userRole && refreshToken) {
      setAuthState({
        user: {
          id: userId,
          role: userRole,
          name: userName || undefined,
          email: userEmail || undefined,
        },
        isAuthenticated: true,
        isLoading: false,
      })
    } else {
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      })
    }
  } catch (error) {
    console.error('Error initializing auth:', error)
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    })
  }
}

/**
 * Login - Store tokens and user info
 */
export function login(
  user: User,
  tokens: { accessToken: string; refreshToken: string }
): void {
  storeTokens(tokens)
  
  localStorage.setItem('user_id', user.id)
  localStorage.setItem('user_role', user.role)
  if (user.name) localStorage.setItem('user_name', user.name)
  if (user.email) localStorage.setItem('user_email', user.email)

  setAuthState({
    user,
    isAuthenticated: true,
    isLoading: false,
  })
}

/**
 * Logout - Clear all auth data
 */
export function logout(): void {
  clearTokens()
  
  localStorage.removeItem('user_id')
  localStorage.removeItem('user_role')
  localStorage.removeItem('user_name')
  localStorage.removeItem('user_email')

  setAuthState({
    user: null,
    isAuthenticated: false,
    isLoading: false,
  })
}

/**
 * Update access token (after refresh)
 */
export function updateAccessToken(token: string): void {
  setAccessToken(token)
}

/**
 * Check if user has role
 */
export function hasRole(role: User['role'] | User['role'][]): boolean {
  const user = authState.user
  if (!user) return false
  
  const roles = Array.isArray(role) ? role : [role]
  return roles.includes(user.role)
}

// Listen for refresh failures
if (typeof window !== 'undefined') {
  window.addEventListener('auth:refresh-failed', () => {
    logout()
  })
}

