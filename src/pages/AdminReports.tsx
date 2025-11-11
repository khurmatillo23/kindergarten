import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminService } from '../api/admin.service'
import { AlertTriangle, CheckCircle2, FileText, TrendingUp, Users, DollarSign, Clock } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Skeleton } from '../components/ui/skeleton'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'

export default function AdminReports() {
  const qc = useQueryClient()
  const { data, isLoading, isError } = useQuery({ 
    queryKey: ['admin-reports'], 
    queryFn: () => adminService.listReports()
  })

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => adminService.getAnalytics(),
    refetchInterval: 60000 // Refresh every minute
  })
  
  const resolve = useMutation({
    mutationFn: async (id: string) => {
      const resolvedBy = localStorage.getItem('user_id')
      const resolvedByName = localStorage.getItem('user_name') ?? 'Admin'
      if (!resolvedBy) {
        throw new Error('Missing user identifier for moderation action')
      }
      await adminService.resolveReport(id, resolvedBy, resolvedByName, 'NO_ACTION')
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-reports'] })
      toast.success('Report resolved successfully')
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to resolve report'
      toast.error(message)
    }
  })

  const pendingReports = data?.filter((r: any) => r.status !== 'RESOLVED') || []
  const resolvedReports = data?.filter((r: any) => r.status === 'RESOLVED') || []

  // Prepare chart data
  const enrollmentTrends = analytics?.enrollment_trends || []
  const revenueTrends = analytics?.revenue_trends || []

  return (
    <>
      <PageHead title="Admin Reports & Analytics" description="Platform-wide analytics and reports" />
      <AnimatedPage>
        <div className="space-y-8">
          {/* Header */}
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Reports & Analytics</h2>
            <p className="text-muted-foreground mt-2">
              Platform-wide KPIs, trends, and moderation reports
            </p>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Total Schools
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <div className="text-3xl font-bold">{analytics?.total_schools || 0}</div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Total Applications
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <div className="text-3xl font-bold">{analytics?.total_applications || 0}</div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Pending Verifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <div className="text-3xl font-bold text-orange-600">{analytics?.pending_verifications || 0}</div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Monthly Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <div className="text-3xl font-bold text-green-600">
                    {parseInt(analytics?.monthly_revenue || '0').toLocaleString()} UZS
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Enrollment Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Enrollment Trends (Last 30 Days)
                </CardTitle>
                <CardDescription>Daily new applications</CardDescription>
              </CardHeader>
              <CardContent>
                {analyticsLoading ? (
                  <Skeleton className="h-64 w-full" />
                ) : enrollmentTrends.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={enrollmentTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="count" stroke="#8884d8" name="Applications" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-64 text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Revenue Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Revenue Trends (Last 12 Months)
                </CardTitle>
                <CardDescription>Monthly revenue breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                {analyticsLoading ? (
                  <Skeleton className="h-64 w-full" />
                ) : revenueTrends.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={revenueTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="amount" fill="#82ca9d" name="Revenue (UZS)" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-64 text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Reports Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Moderation Reports</CardTitle>
                  <CardDescription>
                    Review and resolve reported content
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary">{pendingReports.length} Pending</Badge>
                  <Badge variant="default">{resolvedReports.length} Resolved</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : isError ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
                  <p className="text-destructive">Failed to load reports. Please try again.</p>
                </div>
              ) : !data || data.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
                  <p className="text-muted-foreground">No reports found. Platform is healthy!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.map((r: any) => (
                    <div
                      key={r.id}
                      className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="p-2 bg-muted rounded-lg">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">Report #{r.id.slice(0, 8)}</span>
                              <Badge variant={r.status === 'RESOLVED' ? 'default' : 'secondary'}>
                                {r.status}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground mt-1">
                              <span>Type: {r.targetType}</span>
                              <span>•</span>
                              <span className="font-mono text-xs">Target: {r.targetId}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {r.status !== 'RESOLVED' && (
                        <Button
                          size="sm"
                          onClick={() => resolve.mutate(r.id)}
                          disabled={resolve.isPending}
                          className="hover:scale-105 transition-transform"
                        >
                          <CheckCircle2 className="mr-1 h-4 w-4" />
                          Resolve
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </AnimatedPage>
    </>
  )
}
