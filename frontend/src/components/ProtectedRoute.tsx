import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth, UserRole } from '../contexts/AuthContext'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: UserRole | UserRole[]
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, hasRole, isLoading, getDefaultRoute } = useAuth()
  const location = useLocation()

  const unauthorized = requiredRole ? !hasRole(requiredRole) : false

  useEffect(() => {
    if (unauthorized) {
      toast.error(`Access denied. You don't have permission to view this page.`)
    }
  }, [unauthorized])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent" />
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (unauthorized) {
    const userDashboard = getDefaultRoute()
    return <Navigate to={userDashboard} replace />
  }

  return <>{children}</>
}

