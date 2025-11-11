import { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoadingSpinner from './components/LoadingSpinner'

// Lazy load layouts for better code splitting
const PublicLayout = lazy(() => import('./layouts/PublicLayout'))
const ParentDashboardLayout = lazy(() => import('./layouts/ParentDashboardLayout'))
const SchoolDashboardLayout = lazy(() => import('./layouts/SchoolDashboardLayout'))
const AdminLayout = lazy(() => import('./layouts/AdminLayout'))

// Public Pages - Split by feature
const Home = lazy(() => import('./pages/Home'))
const SchoolsList = lazy(() => import('./pages/SchoolsList'))
const SchoolDetail = lazy(() => import('./pages/SchoolDetail'))
const SchoolPublicProfile = lazy(() => import('./pages/SchoolPublicProfile'))
const Apply = lazy(() => import('./pages/Apply'))
const AdminLogin = lazy(() => import('./pages/AdminLogin'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Unauthorized = lazy(() => import('./pages/Unauthorized'))

// Parent Dashboard Pages - Only loaded when parent role accesses
const ParentDashboardPage = lazy(() => import('./routes/parent/ParentDashboardPage'))
const ParentProfilePage = lazy(() => import('./routes/parent/ParentProfilePage'))
const ParentChildren = lazy(() => import('./routes/parent/ChildrenListPage'))
const ParentApplications = lazy(() => import('./routes/parent/ApplicationsListPage'))
const ApplicationDetail = lazy(() => import('./pages/ApplicationDetail'))
const BookingsPage = lazy(() => import('./routes/parent/BookingsPage'))
const ParentPaymentsPage = lazy(() => import('./routes/parent/ParentPaymentsPage'))
const ParentNotificationsPage = lazy(() => import('./routes/parent/ParentNotificationsPage'))
const ParentMessagesPage = lazy(() => import('./routes/parent/ParentMessagesPage'))
const ParentInbox = lazy(() => import('./pages/ParentInbox'))
const ChildTimelinePage = lazy(() => import('./routes/parent/ChildTimelinePage'))

// School Dashboard Pages - Only loaded when school role accesses
const SchoolDashboard = lazy(() => import('./pages/SchoolDashboard'))
const CrmAdmin = lazy(() => import('./pages/CrmAdmin'))
const AdminApplicants = lazy(() => import('./pages/AdminApplicants'))
const SchoolBilling = lazy(() => import('./pages/SchoolBilling'))
const SchoolProfileEditPage = lazy(() => import('./pages/school/profile/SchoolProfileEditPage'))
const SchoolMediaManager = lazy(() => import('./pages/MediaManager'))
const AnnouncementComposer = lazy(() => import('./pages/AnnouncementComposer'))
const SchoolSettingsPage = lazy(() => import('./pages/school/profile/SchoolSettingsPage'))
const ProgramsListPage = lazy(() => import('./pages/school/ProgramsListPage'))
const GroupsListPage = lazy(() => import('./pages/school/GroupsListPage'))
const FinancePage = lazy(() => import('./pages/school/FinancePage'))
const PayrollPage = lazy(() => import('./pages/school/PayrollPage'))
const EnrollmentListPage = lazy(() => import('./pages/school/EnrollmentListPage'))
const TeacherTimesheetPage = lazy(() => import('./pages/school/TeacherTimesheetPage'))
const TeachersListPage = lazy(() => import('./pages/school/TeachersListPage'))
const TeacherNewModalPage = lazy(() => import('./pages/school/TeacherNewModalPage'))
const TeacherDetailModalPage = lazy(() => import('./pages/school/TeacherDetailModalPage'))

// Admin Dashboard Pages - Only loaded when admin role accesses
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const AdminVerification = lazy(() => import('./pages/AdminVerification'))
const AdminReports = lazy(() => import('./pages/AdminReports'))
const AdminFeatured = lazy(() => import('./pages/AdminFeatured'))

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#F9FAFB',
            color: '#1F2937',
            borderRadius: '12px',
            padding: '16px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
          },
        }}
      />
      <Suspense fallback={<LoadingSpinner fullScreen text="Loading application..." />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="schools" element={<SchoolsList />} />
            <Route path="schools/:schoolId" element={<SchoolPublicProfile />} />
            <Route path="schools/:id" element={<SchoolDetail />} />
            <Route path="apply" element={<Apply />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="admin/login" element={<AdminLogin />} />
          </Route>

          {/* Parent Dashboard Routes */}
          <Route path="/parent" element={
            <ProtectedRoute requiredRole="PARENT">
              <ParentDashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/parent/dashboard" replace />} />
            <Route path="dashboard" element={<ParentDashboardPage />} />
            <Route path="profile" element={<ParentProfilePage />} />
            <Route path="children" element={<ParentChildren />} />
            <Route path="applications" element={<ParentApplications />} />
            <Route path="bookings" element={<BookingsPage />} />
            <Route path="payments" element={<ParentPaymentsPage />} />
            <Route path="notifications" element={<ParentNotificationsPage />} />
            <Route path="messages" element={<ParentMessagesPage />} />
            <Route path="inbox" element={<ParentInbox />} />
            <Route path="child/:id/timeline" element={<ChildTimelinePage />} />
            <Route path="applications/:id" element={<ApplicationDetail />} />
          </Route>

          {/* School Dashboard Routes */}
          <Route path="/school" element={
            <ProtectedRoute requiredRole="SCHOOL_ADMIN">
              <SchoolDashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/school/dashboard" replace />} />
            <Route path="dashboard" element={<SchoolDashboard />} />
            <Route path="profile" element={<SchoolProfileEditPage />} />
            <Route path="admin/media" element={<SchoolMediaManager />} />
            <Route path="profile/media" element={<SchoolMediaManager />} />
            <Route path="profile/settings" element={<SchoolSettingsPage />} />
            <Route path="programs" element={<ProgramsListPage />} />
            <Route path="groups" element={<GroupsListPage />} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="payroll" element={<PayrollPage />} />
            <Route path="enrollments" element={<EnrollmentListPage />} />
            <Route path="teachers" element={<TeachersListPage />} />
            <Route path="teachers/new" element={<TeacherNewModalPage />} />
            <Route path="teachers/:id" element={<TeacherDetailModalPage />} />
            <Route path="teachers/timesheet" element={<TeacherTimesheetPage />} />
            <Route path="admin/crm" element={<CrmAdmin />} />
            <Route path="admin/applicants" element={<AdminApplicants />} />
            <Route path="admin/billing" element={<SchoolBilling />} />
            <Route path="admin/announcements" element={<AnnouncementComposer />} />
          </Route>

          {/* Admin Dashboard Routes */}
          <Route path="/admin" element={
            <ProtectedRoute requiredRole="PLATFORM_ADMIN">
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="verification" element={<AdminVerification />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="featured" element={<AdminFeatured />} />
          </Route>

          {/* Error Routes */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  )
}


