import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth, UserRole } from '../contexts/AuthContext'
import { authLogin } from '../lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'

export default function AdminLogin() {
  const [email, setEmail] = React.useState('admin@example.com')
  const [password, setPassword] = React.useState('password')
  const [selectedRole, setSelectedRole] = React.useState<UserRole>('PLATFORM_ADMIN')
  const [error, setError] = React.useState<string | null>(null)
  const [demoMode, setDemoMode] = React.useState(true)
  
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated, getDefaultRoute } = useAuth()

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard')
    }
  }, [isAuthenticated, navigate])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (demoMode) {
      // Demo mode: simulate login based on selected role
      const userId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0
        const v = c === 'x' ? r : (r & 0x3) | 0x8
        return v.toString(16)
      })
      
      const userName = selectedRole === 'PARENT' ? 'Demo Parent' : 
                      selectedRole === 'SCHOOL_ADMIN' ? 'Demo School Admin' : 
                      'Demo Platform Admin'
      
      // Generate a demo token
      const demoToken = 'demo_token_' + Date.now()
      
      // Login with user info and token
      login(
        {
          id: userId,
          role: selectedRole,
          name: userName,
          email,
        },
        {
          accessToken: demoToken,
          refreshToken: demoToken,
        }
      )

      // Redirect based on role using the helper from context
      const from = (location.state as any)?.from?.pathname
      const defaultRoute = getDefaultRoute(selectedRole)
      
      // If they were trying to access a specific page, go there
      // Otherwise, go to their default dashboard
      navigate(from || defaultRoute, { replace: true })
    } else {
      // Real authentication
      try {
        const data = await authLogin(email, password)
        
        const role: UserRole = (data.role as UserRole) || 'PLATFORM_ADMIN'
        
        login(
          {
            id: data.userId || 'admin',
            role,
            name: data.name,
            email,
          },
          {
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
          }
        )
        
        // Redirect to appropriate dashboard
        const from = (location.state as any)?.from?.pathname
        const defaultRoute = getDefaultRoute(role)
        navigate(from || defaultRoute, { replace: true })
      } catch (e: any) {
        setError('Login failed: ' + (e.message || 'Invalid credentials'))
      }
    }
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Login</CardTitle>
          <CardDescription>
            Enter your credentials to access the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="flex items-center space-x-2 p-3 bg-accent rounded-lg">
              <input
                type="checkbox"
                id="demoMode"
                checked={demoMode}
                onChange={(e) => setDemoMode(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="demoMode" className="text-sm font-medium cursor-pointer">
                Demo Mode (No authentication required)
              </label>
            </div>

            {demoMode && (
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Login as:
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="PARENT">Parent</option>
                  <option value="SCHOOL_ADMIN">School Admin</option>
                  <option value="PLATFORM_ADMIN">Platform Admin</option>
                </select>
                <p className="text-xs text-muted-foreground">
                  Choose your role for demo access
                </p>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={demoMode}
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={demoMode}
              />
            </div>
            
            {error && (
              <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md border border-destructive/20">
                {error}
              </div>
            )}
            
            <Button type="submit" className="w-full">
              {demoMode ? 'Continue as ' + selectedRole.replace('_', ' ') : 'Login'}
            </Button>

            {demoMode && (
              <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-md text-xs text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                <strong>Demo Mode:</strong> You can explore the platform without authentication. 
                All data is stored locally in your browser.
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}



