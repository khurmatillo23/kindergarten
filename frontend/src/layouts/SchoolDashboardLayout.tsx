import { Outlet } from 'react-router-dom'
import { useState } from 'react'
import { LayoutDashboard, Users, ClipboardList, CreditCard, DollarSign, Wallet, Image, MessageSquare } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import Breadcrumb from '../components/Breadcrumb'

export default function SchoolDashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const sidebarLinks = [
    { to: '/school/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/school/programs', label: 'Programs', icon: ClipboardList },
    { to: '/school/groups', label: 'Groups', icon: Users },
    { to: '/school/teachers', label: 'Teachers', icon: Users },
    { to: '/school/enrollments', label: 'Enrollments', icon: Users },
    { to: '/school/admin/crm', label: 'CRM', icon: Users },
    { to: '/school/admin/applicants', label: 'Applicants', icon: ClipboardList },
    { to: '/school/admin/announcements', label: 'Announcements', icon: MessageSquare },
    { to: '/school/admin/media', label: 'Media Manager', icon: Image },
    { to: '/school/admin/billing', label: 'Billing', icon: CreditCard },
    { to: '/school/finance', label: 'Finance', icon: DollarSign },
    { to: '/school/payroll', label: 'Payroll', icon: Wallet },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed Sidebar */}
      <Sidebar 
        links={sidebarLinks} 
        title="School Portal"
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      {/* Main Content Area */}
      <div className="lg:ml-64">
        {/* Fixed Topbar */}
        <Topbar 
          title="School Dashboard" 
          subtitle="Manage your institution"
          onMenuClick={() => setIsSidebarOpen(true)}
        />
        
        {/* Scrollable Main Content */}
        <main className="p-4 md:p-6 min-h-[calc(100vh-4rem)]">
          <Breadcrumb />
          <div className="mt-4">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

