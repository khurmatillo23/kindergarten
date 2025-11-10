import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FileCheck, Users, UserPlus, DollarSign, Plus, Upload, Megaphone, Clock, Mail } from 'lucide-react'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Skeleton } from '../components/ui/skeleton'
import { applicationService, paymentService } from '../api'
import { showInfo } from '../lib/toast'
import StatCard from '../components/dashboard/StatCard'
import StatusBadge from '../components/dashboard/StatusBadge'
import QuickActionCard from '../components/dashboard/QuickActionCard'

// Mock school ID - in real app, this would come from user context
const DEMO_SCHOOL_ID = '550e8400-e29b-41d4-a716-446655440000'

export default function SchoolDashboard() {
  const navigate = useNavigate()

  // Fetch school applications
  const { data: applications, isLoading: applicationsLoading } = useQuery({
    queryKey: ['school-applications', DEMO_SCHOOL_ID],
    queryFn: () => applicationService.getSchoolApplications(DEMO_SCHOOL_ID),
  })

  // Fetch school payments
  const { data: payments, isLoading: paymentsLoading } = useQuery({
    queryKey: ['school-payments', DEMO_SCHOOL_ID],
    queryFn: () => paymentService.getSchoolPayments(DEMO_SCHOOL_ID),
  })

  const pendingApps = applications?.filter(app => app.status === 'PENDING').length || 0
  const approvedApps = applications?.filter(app => app.status === 'APPROVED').length || 0
  const recentApplications = applications?.slice(0, 5) || []

  const monthlyRevenue = payments?.reduce((sum, payment) => 
    payment.status === 'COMPLETED' ? sum + payment.amount : sum, 0
  ) || 0

  // Mock parent inquiries - in real app, these would come from CRM API
  const mockInquiries = [
    { id: 1, parentName: 'John Doe', subject: 'Enrollment inquiry', time: '2 hours ago', unread: true },
    { id: 2, parentName: 'Jane Smith', subject: 'Program details', time: '5 hours ago', unread: true },
    { id: 3, parentName: 'Mike Johnson', subject: 'Tuition fees', time: '1 day ago', unread: false },
  ]

  return (
    <>
      <PageHead 
        title="School Dashboard" 
        description="Manage your school, students, and applications"
      />
      <AnimatedPage>
        <div className="space-y-8 p-6">
          {/* Header with Enhanced Glassmorphism */}
          <div className="relative bg-gradient-to-br from-[#2563EB] via-[#1d4ed8] to-purple-600 text-white rounded-2xl p-8 shadow-glass-lg overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl" />
            <div className="relative z-10">
              <h2 className="text-3xl font-bold tracking-tight">School Management Dashboard</h2>
              <p className="mt-2 opacity-90">
                Monitor your institution's performance and activities
              </p>
            </div>
          </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Pending Applications"
          value={pendingApps}
          icon={Clock}
          description="Awaiting review"
          color="orange"
          loading={applicationsLoading}
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Enrolled Students"
          value={approvedApps}
          icon={Users}
          description="Currently enrolled"
          color="green"
          loading={applicationsLoading}
          trend={{ value: 8, isPositive: true }}
        />
        <StatCard
          title="Total Applications"
          value={applications?.length || 0}
          icon={FileCheck}
          description="All time"
          color="blue"
          loading={applicationsLoading}
        />
        <StatCard
          title="Monthly Revenue"
          value={`$${monthlyRevenue.toFixed(2)}`}
          icon={DollarSign}
          description="This month"
          color="purple"
          loading={paymentsLoading}
          trend={{ value: 15, isPositive: true }}
        />
      </div>

      {/* Recent Applications */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-[#1F2937]">Recent Applications</h3>
          <Button variant="outline" size="sm" asChild>
            <Link to="/school/admin/applicants">
              View All
            </Link>
          </Button>
        </div>

        {applicationsLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl" />
            ))}
          </div>
        ) : recentApplications.length > 0 ? (
          <div className="space-y-3">
            {recentApplications.map((app) => (
              <Card 
                key={app.id} 
                className="hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer border-l-4 border-l-[#2563EB]"
                onClick={() => {
                  showInfo(`Opening application for ${app.childName}`)
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-semibold text-[#1F2937]">{app.childName}</h4>
                        <StatusBadge status={app.status} />
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>Applied: {new Date(app.submittedAt).toLocaleDateString()}</span>
                        {app.programName && (
                          <>
                            <span>•</span>
                            <span>{app.programName}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      asChild
                      onClick={(e) => {
                        e.stopPropagation()
                      }}
                    >
                      <Link to={`/school/admin/applicants?app=${app.id}`}>
                        Review
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileCheck className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No applications yet</p>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Parent Inquiries */}
        <Card className="hover:shadow-lg transition-shadow duration-200">
          <CardHeader>
            <CardTitle className="text-[#1F2937]">Parent Inquiries</CardTitle>
            <CardDescription>
              Recent messages from parents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockInquiries.map((inquiry) => (
                <div
                  key={inquiry.id}
                  className="flex items-start gap-3 p-4 rounded-xl hover:bg-[#2563EB]/5 transition-all duration-200 cursor-pointer hover:shadow-md hover:-translate-y-0.5"
                  onClick={() => {
                    showInfo(`Opening message from ${inquiry.parentName}`)
                    setTimeout(() => navigate('/school/admin/crm'), 500)
                  }}
                >
                  <div className="p-2 bg-[#2563EB]/10 rounded-full transition-colors hover:bg-[#2563EB]/20">
                    <Mail className="h-4 w-4 text-[#2563EB]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm truncate text-[#1F2937]">{inquiry.parentName}</p>
                      {inquiry.unread && (
                        <span className="h-2 w-2 bg-[#22C55E] rounded-full animate-pulse" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{inquiry.subject}</p>
                    <p className="text-xs text-muted-foreground mt-1">{inquiry.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button 
              variant="outline" 
              className="w-full mt-4" 
              asChild
            >
              <Link to="/school/admin/crm">
                View All Messages
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card className="hover:shadow-lg transition-shadow duration-200">
          <CardHeader>
            <CardTitle className="text-[#1F2937]">Quick Links</CardTitle>
            <CardDescription>
              Common administrative tasks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full justify-start hover:border-[#2563EB] hover:text-[#2563EB]" 
              asChild
            >
              <Link to="/school/admin/applicants">
                <FileCheck className="mr-2 h-4 w-4" />
                Review Applications
              </Link>
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start hover:border-[#22C55E] hover:text-[#22C55E]" 
              asChild
            >
              <Link to="/school/admin/crm">
                <UserPlus className="mr-2 h-4 w-4" />
                Manage Leads
              </Link>
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start hover:border-[#FACC15] hover:text-[#FACC15]" 
              asChild
            >
              <Link to="/school/admin/billing">
                <DollarSign className="mr-2 h-4 w-4" />
                View Billing
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold mb-4 text-[#1F2937]">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <QuickActionCard
            title="Add Class/Program"
            description="Create new class or program offering"
            icon={Plus}
            onClick={() => {
              showInfo('Navigating to programs...')
              setTimeout(() => navigate('/school/programs'), 500)
            }}
            color="blue"
          />
          <QuickActionCard
            title="Media Manager"
            description="Review and approve media uploads"
            icon={Upload}
            onClick={() => {
              navigate('/school/admin/media')
            }}
            color="green"
          />
          <QuickActionCard
            title="Send Announcement"
            description="Notify parents about updates"
            icon={Megaphone}
            onClick={() => {
              showInfo('Opening announcement composer...')
              setTimeout(() => navigate('/school/admin/crm'), 500)
            }}
            color="orange"
          />
        </div>
      </div>
        </div>
      </AnimatedPage>
    </>
  )
}

