import { Link, useNavigate } from 'react-router-dom'
import { ShieldAlert, Home, ArrowLeft } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'

export default function Unauthorized() {
  const navigate = useNavigate()
  const { user, getDefaultRoute } = useAuth()

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-destructive/10 p-4">
              <ShieldAlert className="w-12 h-12 text-destructive" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold">403</CardTitle>
          <CardDescription className="text-lg mt-2">
            Unauthorized Access
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <p className="text-muted-foreground mb-2">
              You don't have permission to access this page.
            </p>
            {user && (
              <div className="mt-4 p-3 bg-accent rounded-lg">
                <p className="text-sm">
                  <strong>Your Role:</strong> {user.role.replace('_', ' ')}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  You can only access pages assigned to your role
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
            
            {user ? (
              <Button
                className="w-full"
                asChild
              >
                <Link to={getDefaultRoute()}>
                  <Home className="mr-2 h-4 w-4" />
                  Go to My Dashboard
                </Link>
              </Button>
            ) : (
              <Button
                className="w-full"
                asChild
              >
                <Link to="/login">
                  Login
                </Link>
              </Button>
            )}
          </div>

          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              If you believe this is an error, please contact support
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

