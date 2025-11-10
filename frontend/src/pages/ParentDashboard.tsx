import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Baby, FileText, School, Plus, Send, Calendar, DollarSign, GraduationCap, TrendingUp, Clock } from 'lucide-react'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Skeleton } from '../components/ui/skeleton'
import { Badge } from '../components/ui/badge'
import { DataTable } from '../components/ui/data-table'
import { EmptyState } from '../components/ui/empty-state'
import PageHead from '../components/PageHead'
import AnimatedPage from '../components/AnimatedPage'
import { useAuth } from '../contexts/AuthContext'
import { userService, applicationService } from '../api'
import StatCard from '../components/dashboard/StatCard'
import QuickActionCard from '../components/dashboard/QuickActionCard'

export default function ParentDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const parentId = user?.id || ''

  // Fetch children
  const { data: children, isLoading: childrenLoading } = useQuery({
    queryKey: ['children', parentId],
    queryFn: () => userService.getChildren(parentId),
    enabled: !!parentId,
  })

  // Fetch applications
  const { data: applications, isLoading: applicationsLoading } = useQuery({
    queryKey: ['applications', 'mine'],
    queryFn: () => applicationService.getMyApplications(),
  })

  const pendingApps = applications?.filter(app => app.status === 'PENDING').length || 0
  const approvedApps = applications?.filter(app => app.status === 'APPROVED').length || 0

  // Define columns for DataTable
  const applicationColumns = [
    {
      key: 'childName',
      label: 'Child Name',
      render: (app: any) => <span className="font-medium">{app.childName || 'N/A'}</span>,
    },
    {
      key: 'schoolName',
      label: 'School',
      render: (app: any) => <span className="text-muted-foreground">{app.schoolName || 'N/A'}</span>,
    },
    {
      key: 'programName',
      label: 'Program',
      render: (app: any) => <span>{app.programName || 'General'}</span>,
    },
    {
      key: 'submittedAt',
      label: 'Submitted',
      render: (app: any) => (
        <span className="text-muted-foreground text-sm">
          {new Date(app.submittedAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (app: any) => (
        <Badge 
          className={
            app.status === 'APPROVED' ? 'bg-green-500 hover:bg-green-600 text-white' :
            app.status === 'PENDING' ? 'bg-yellow-500 hover:bg-yellow-600 text-white' :
            app.status === 'REVIEWING' ? 'bg-blue-500 hover:bg-blue-600 text-white' :
            app.status === 'REJECTED' ? 'bg-red-500 hover:bg-red-600 text-white' :
            ''
          }
        >
          {app.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: '',
      width: 'w-20',
      render: (app: any) => (
        <Button variant="ghost" size="sm" asChild>
          <Link to={`/parent/applications/${app.id}`}>
            View
          </Link>
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHead 
        title="Parent Dashboard" 
        description="Manage your children's education applications and progress"
      />
      <AnimatedPage>
        <div className="space-y-8">
          {/* Welcome Section with Gradient */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative p-8 rounded-2xl glass-card overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/20 via-purple-500/10 to-transparent rounded-full blur-3xl" />
            <div className="relative z-10">
              <h2 className="text-3xl font-bold tracking-tight gradient-text-primary">
                Welcome back, {user?.name || 'Parent'}!
              </h2>
              <p className="text-muted-foreground mt-2">
                Here's an overview of your children's education journey
              </p>
            </div>
          </motion.div>
      
      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="My Children"
          value={children?.length || 0}
          icon={Baby}
          description="Children profiles"
          color="blue"
          loading={childrenLoading}
        />
        <StatCard
          title="Pending Applications"
          value={pendingApps}
          icon={Clock}
          description="Awaiting response"
          color="orange"
          loading={applicationsLoading}
        />
        <StatCard
          title="Approved"
          value={approvedApps}
          icon={FileText}
          description="Successfully accepted"
          color="green"
          loading={applicationsLoading}
        />
      </div>

      {/* Children Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold">My Children</h3>
            <p className="text-sm text-muted-foreground">View your children's profiles and progress</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/parent/children">
              View All
            </Link>
          </Button>
        </div>
        
        {childrenLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map(i => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : children && children.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {children.map((child, index) => (
              <motion.div
                key={child.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <Card className="glass-card hover:shadow-glass-lg transition-all duration-300 group border-0">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg group-hover:text-primary transition-colors">{child.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          Born: {new Date(child.birthdate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="p-3 bg-primary/10 rounded-full">
                        <Baby className="h-6 w-6 text-primary" />
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm mb-4">
                      {child.educationStage && (
                        <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                          <span className="text-muted-foreground flex items-center">
                            <School className="h-3 w-3 mr-1" />
                            School:
                          </span>
                          <span className="font-medium">{child.educationStage}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                        <span className="text-muted-foreground flex items-center">
                          <GraduationCap className="h-3 w-3 mr-1" />
                          Progress:
                        </span>
                        <Badge variant="secondary">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          On Track
                        </Badge>
                      </div>
                      {child.interests && child.interests.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {child.interests.slice(0, 3).map((interest, idx) => (
                            <span
                              key={idx}
                              className="text-xs px-2 py-1 bg-accent rounded-full"
                            >
                              {interest}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <Button variant="outline" size="sm" className="w-full" asChild>
                      <Link to="/parent/children">
                        View Details
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card className="border-dashed glass-card">
            <CardContent className="p-0">
              <EmptyState
                icon={Baby}
                title="No children profiles yet"
                description="Add your child's profile to start applying to schools"
                action={{
                  label: "Add Your First Child",
                  onClick: () => navigate('/parent/children'),
                  icon: Plus,
                }}
              />
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Applications Table with Status Tags */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold">Applications Status</h3>
            <p className="text-sm text-muted-foreground">Track your school applications with colored status tags</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/parent/applications">
              View All
            </Link>
          </Button>
        </div>

        <DataTable
          data={applications || []}
          columns={applicationColumns}
          searchable={true}
          searchPlaceholder="Search applications..."
          searchKeys={['childName', 'schoolName', 'status']}
          pageSize={5}
          loading={applicationsLoading}
          emptyState={
            <EmptyState
              icon={FileText}
              title="No applications yet"
              description="Start by browsing schools and submitting your first application"
              action={{
                label: "Submit Your First Application",
                onClick: () => navigate('/schools'),
                icon: Send,
              }}
            />
          }
          onRowClick={(app) => navigate(`/parent/applications/${app.id}`)}
        />
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h3 className="text-xl font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <QuickActionCard
            title="Apply to Schools"
            description="Submit new application to schools"
            icon={Send}
            onClick={() => navigate('/schools')}
            color="blue"
          />
          <QuickActionCard
            title="View Timeline"
            description="Track application progress timeline"
            icon={Calendar}
            onClick={() => navigate('/parent/applications')}
            color="green"
          />
          <QuickActionCard
            title="Pay Fees"
            description="View and pay pending school fees"
            icon={DollarSign}
            onClick={() => navigate('/parent/applications')}
            color="purple"
          />
        </div>
        </motion.div>
      </div>
      </AnimatedPage>
    </>
  )
}

