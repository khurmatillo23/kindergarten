import React from 'react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authRegister } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'

interface RegisterFormState {
  name: string
  email: string
  phone: string
  password: string
  confirmPassword: string
  role: 'PARENT' | 'SCHOOL_ADMIN' | 'PLATFORM_ADMIN'
}

const initialState: RegisterFormState = {
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  role: 'PARENT',
}

export default function Register() {
  const navigate = useNavigate()
  const { isAuthenticated, getDefaultRoute } = useAuth()
  const [formState, setFormState] = React.useState<RegisterFormState>(initialState)

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate(getDefaultRoute(), { replace: true })
    }
  }, [isAuthenticated, getDefaultRoute, navigate])

  const registerMutation = useMutation({
    mutationFn: async () => {
      const { confirmPassword, ...payload } = formState
      return authRegister(payload)
    },
    onSuccess: () => {
      toast.success('Registration successful! You can now log in.')
      setFormState(initialState)
      navigate('/login', { replace: true })
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Registration failed. Please try again.')
    },
  })

  const handleChange = (field: keyof RegisterFormState) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormState(prev => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!formState.name.trim() || !formState.email.trim() || !formState.phone.trim()) {
      toast.error('Please fill in all required fields.')
      return
    }

    if (formState.password.length < 6) {
      toast.error('Password must be at least 6 characters long.')
      return
    }

    if (formState.password !== formState.confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    registerMutation.mutate()
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Create an Account</CardTitle>
          <CardDescription className="text-center">
            Register as a parent, school administrator, or platform administrator.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Jane Doe"
                  value={formState.name}
                  onChange={handleChange('name')}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="+998 90 123 45 67"
                  value={formState.phone}
                  onChange={handleChange('phone')}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={formState.email}
                onChange={handleChange('email')}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formState.password}
                  onChange={handleChange('password')}
                  required
                  minLength={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formState.confirmPassword}
                  onChange={handleChange('confirmPassword')}
                  required
                  minLength={6}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select
                value={formState.role}
                onValueChange={(value: RegisterFormState['role']) =>
                  setFormState(prev => ({ ...prev, role: value }))
                }
              >
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PARENT">Parent / Guardian</SelectItem>
                  <SelectItem value="SCHOOL_ADMIN">School Administrator</SelectItem>
                  <SelectItem value="PLATFORM_ADMIN">Platform Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? 'Registering…' : 'Create Account'}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col items-center space-y-2">
          <p className="text-sm text-muted-foreground">
            By registering, you agree to our{' '}
            <a href="/terms" className="text-primary underline-offset-2 hover:underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="/privacy" className="text-primary underline-offset-2 hover:underline">
              Privacy Policy
            </a>.
          </p>
          <Button
            variant="link"
            className="text-sm"
            onClick={() => navigate('/login')}
          >
            Already have an account? Log in
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

