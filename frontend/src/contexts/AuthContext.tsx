import React, { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  getAuthState,
  subscribeAuth,
  initializeAuth,
  login as authLogin,
  logout as authLogout,
  hasRole as authHasRole,
  type User,
} from '../lib/auth-store'

export type UserRole = 'PARENT' | 'SCHOOL_ADMIN' | 'PLATFORM_ADMIN'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (user: User, tokens: { accessToken: string; refreshToken: string }) => void
  logout: () => void
  hasRole: (role: UserRole | UserRole[]) => boolean
  getDefaultRoute: (role?: UserRole) => string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState(getAuthState())
  const navigate = useNavigate()

  // Initialize auth on mount
  useEffect(() => {
    initializeAuth()
    
    // Subscribe to auth state changes
    const unsubscribe = subscribeAuth((state) => {
      setAuthState(state)
    })

    return unsubscribe
  }, [])

  // Handle refresh failures - redirect to login
  useEffect(() => {
    const handleRefreshFailure = () => {
      toast.error('Your session has expired. Please login again.')
      navigate('/login')
    }

    window.addEventListener('auth:refresh-failed', handleRefreshFailure)
    return () => window.removeEventListener('auth:refresh-failed', handleRefreshFailure)
  }, [navigate])

  const login = (user: User, tokens: { accessToken: string; refreshToken: string }) => {
    authLogin(user, tokens)
    toast.success(`Welcome back, ${user.name || 'User'}!`)
  }

  const logout = () => {
    authLogout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  const hasRole = (roles: UserRole | UserRole[]): boolean => {
    return authHasRole(roles as User['role'] | User['role'][])
  }

  const getDefaultRoute = (role?: UserRole): string => {
    const userRole = role || authState.user?.role
    switch (userRole) {
      case 'PARENT':
        return '/parent/dashboard'
      case 'SCHOOL_ADMIN':
        return '/school/dashboard'
      case 'PLATFORM_ADMIN':
        return '/admin/dashboard'
      default:
        return '/'
    }
  }

  const value: AuthContextType = {
    user: authState.user,
    isAuthenticated: authState.isAuthenticated,
    isLoading: authState.isLoading,
    login,
    logout,
    hasRole,
    getDefaultRoute,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

