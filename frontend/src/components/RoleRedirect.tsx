import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

/**
 * Redirects authenticated users to their role-specific dashboard
 * Useful for root paths or after login
 */
export default function RoleRedirect() {
  const { isAuthenticated, getDefaultRoute, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Redirect to user's dashboard based on their role
  const dashboardRoute = getDefaultRoute()
  return <Navigate to={dashboardRoute} replace />
}

