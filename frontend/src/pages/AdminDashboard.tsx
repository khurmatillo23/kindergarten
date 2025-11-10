import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { School, FileText, DollarSign, CheckCircle, XCircle, Clock } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Skeleton } from '../components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { adminService } from '../api'
import { useAuth } from '../contexts/AuthContext'
import StatCard from '../components/dashboard/StatCard'
import StatusBadge from '../components/dashboard/StatusBadge'
import ConfirmDialog from '../components/ConfirmDialog'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'

export default function AdminDashboard() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean
    schoolId: string
    schoolName: string
    action: 'approve' | 'reject'
    reason?: string
  }>({ open: false, schoolId: '', schoolName: '', action: 'approve' })

  // Fetch admin metrics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => adminService.getAnalytics(),
  })

  // Fetch verification queue
  const { data: verificationQueue, isLoading: queueLoading } = useQuery({
    queryKey: ['verification-queue'],
    queryFn: () => adminService.getVerificationQueue(),
  })

  // Verification mutation
  const verifyMutation = useMutation({
    mutationFn: async ({
      verificationId,
      action,
      reason,
    }: {
      verificationId: string
      action: 'approve' | 'reject'
      reason?: string
    }) => {
      if (!user) {
        throw new Error('You must be logged in as an administrator to perform this action.')
      }

      const reviewerId = user.id
      const reviewerName = user.name || 'Administrator'

      if (action === 'approve') {
        await adminService.approveVerification(verificationId, reviewerId, reviewerName, reason)
      } else {
        if (!reason) {
          throw new Error('Rejection reason is required.')
        }
        await adminService.rejectVerification(verificationId, reviewerId, reviewerName, reason)
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['verification-queue'] })
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] })
      setConfirmDialog(prev => ({ ...prev, open: false, reason: undefined }))
      toast.success(
        variables.action === 'approve'
          ? '✅ School approved successfully!' 
          : '❌ School verification rejected'
      )
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to process verification')
    },
  })

  const handleVerificationClick = (schoolId: string, schoolName: string, action: 'approve' | 'reject') => {
    let reason: string | undefined = undefined

    if (action === 'reject') {
      reason = window.prompt('Provide a reason for rejecting this verification request:', '') || undefined
      if (!reason) {
        toast.error('Rejection reason is required.')
        return
      }
    }

    setConfirmDialog({ open: true, schoolId, schoolName, action, reason })
  }

  const handleConfirmVerification = () => {
    verifyMutation.mutate({
      verificationId: confirmDialog.schoolId,
      action: confirmDialog.action,
      reason: confirmDialog.reason,
    })
  }

  // Mock data for charts - in real app, this would come from API
  const applicationsTrend = [
    { month: 'Jan', applications: 45, schools: 12 },
    { month: 'Feb', applications: 52, schools: 15 },
    { month: 'Mar', applications: 61, schools: 18 },
    { month: 'Apr', applications: 58, schools: 21 },
    { month: 'May', applications: 70, schools: 24 },
    { month: 'Jun', applications: 85, schools: 28 },
  ]

  const revenueData = [
    { month: 'Jan', revenue: 12400 },
    { month: 'Feb', revenue: 15800 },
    { month: 'Mar', revenue: 18200 },
    { month: 'Apr', revenue: 16900 },
    { month: 'May', revenue: 21500 },
    { month: 'Jun', revenue: 24800 },
  ]

  const pendingVerifications = verificationQueue?.filter(v => v.status === 'PENDING') || []

  return (
    <>
      <PageHead 
        title="Admin Dashboard" 
        description="Platform administration and system management"
      />
      <AnimatedPage>
        <div className="space-y-8">
          {/* Header with Gradient Accent */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative p-8 rounded-2xl glass-card overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-purple-500/20 via-primary/10 to-transparent rounded-full blur-3xl" />
            <div className="relative z-10">
              <h2 className="text-3xl font-bold tracking-tight gradient-text-primary">
                Platform Admin Dashboard
              </h2>
              <p className="text-muted-foreground mt-2">
                System-wide metrics and management
              </p>
            </div>
          </motion.div>

      {/* Stats Cards */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, staggerChildren: 0.1 }}
      >
        <StatCard
          title="Total Schools"
          value={analytics?.total_schools || 0}
          icon={School}
          description="Registered institutions"
          color="blue"
          loading={analyticsLoading}
          trend={{ value: 18, isPositive: true }}
        />
        <StatCard
          title="Pending Verifications"
          value={pendingVerifications.length}
          icon={Clock}
          description="Awaiting approval"
          color="orange"
          loading={queueLoading}
        />
        <StatCard
          title="Total Applications"
          value={analytics?.total_applications || 0}
          icon={FileText}
          description="All submissions"
          color="purple"
          loading={analyticsLoading}
          trend={{ value: 23, isPositive: true }}
        />
        <StatCard
          title="Monthly Revenue"
          value={analytics?.monthly_revenue || '$0'}
          icon={DollarSign}
          description="Payment volume"
          color="green"
          loading={analyticsLoading}
          trend={{ value: 12, isPositive: true }}
        />
      </motion.div>

      {/* Charts with Glassmorphism */}
      <motion.div 
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="glass-card hover:shadow-glass-lg transition-all duration-300 border-0">
          <CardHeader>
            <CardTitle>Applications & Schools Trend</CardTitle>
            <CardDescription>
              Monthly growth over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={applicationsTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="applications"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Applications"
                />
                <Line
                  type="monotone"
                  dataKey="schools"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="Schools"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass-card hover:shadow-glass-lg transition-all duration-300 border-0">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
            <CardDescription>
              Monthly revenue from subscriptions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#8b5cf6" name="Revenue ($)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Verification Queue */}
      <Card className="glass-card border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>School Verification Queue</CardTitle>
              <CardDescription>
                Review and approve pending school registrations
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {pendingVerifications.length} pending
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {queueLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : pendingVerifications.length > 0 ? (
            <div className="space-y-3">
              {pendingVerifications.map((request, index) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
                  className="flex items-center justify-between p-4 border rounded-lg hover:shadow-lg transition-all cursor-pointer"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-semibold">{request.schoolName}</h4>
                      <StatusBadge status={request.status} />
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <span>Request ID: {request.id}</span>
                      <span>•</span>
                      <span>
                        Submitted:{' '}
                        {request.submittedAt ? new Date(request.submittedAt).toLocaleDateString() : '—'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleVerificationClick(request.id, request.schoolName ?? 'Unnamed School', 'approve')}
                      disabled={verifyMutation.isPending}
                      className="hover:scale-105 transition-transform"
                    >
                      <CheckCircle className="mr-1 h-4 w-4" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleVerificationClick(request.id, request.schoolName ?? 'Unnamed School', 'reject')}
                      disabled={verifyMutation.isPending}
                      className="hover:scale-105 transition-transform"
                    >
                      <XCircle className="mr-1 h-4 w-4" />
                      Reject
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">All schools verified! No pending requests.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reports Tab */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
      <Card className="hover:shadow-lg transition-shadow duration-300">
        <CardHeader>
          <CardTitle>Reports & Analytics</CardTitle>
          <CardDescription>
            Detailed platform insights
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="schools">Schools</TabsTrigger>
              <TabsTrigger value="applications">Applications</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="space-y-4 mt-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground">Avg Applications/School</div>
                  <div className="text-2xl font-bold mt-1">
                    {analytics ? Math.round((Number(analytics.total_applications || 0) / Number(analytics.total_schools || 1)) * 10) / 10 : 0}
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground">Approval Rate</div>
                  <div className="text-2xl font-bold mt-1 text-green-600">78%</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground">Active Parents</div>
                  <div className="text-2xl font-bold mt-1">{analytics?.daily_active_parents || 0}</div>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="schools" className="mt-4">
              <p className="text-sm text-muted-foreground">
                Detailed school analytics will be displayed here
              </p>
            </TabsContent>
            <TabsContent value="applications" className="mt-4">
              <p className="text-sm text-muted-foreground">
                Application trends and statistics will be displayed here
              </p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      </motion.div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog({ ...confirmDialog, open })}
        title={`${confirmDialog.action === 'approve' ? 'Approve' : 'Reject'} School Verification`}
        description={`Are you sure you want to ${confirmDialog.action} "${confirmDialog.schoolName}"? This action will ${confirmDialog.action === 'approve' ? 'grant them access to the platform' : 'deny their registration request'}.`}
        confirmText={confirmDialog.action === 'approve' ? 'Approve' : 'Reject'}
        variant={confirmDialog.action === 'approve' ? 'default' : 'destructive'}
        onConfirm={handleConfirmVerification}
      />
        </div>
      </AnimatedPage>
    </>
  )
}



