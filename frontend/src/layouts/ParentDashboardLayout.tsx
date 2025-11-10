import { Outlet } from 'react-router-dom'
import { useState } from 'react'
import { LayoutDashboard, Baby, FileText, School, MessageSquare } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import Breadcrumb from '../components/Breadcrumb'
import { useAuth } from '../contexts/AuthContext'

export default function ParentDashboardLayout() {
  const { user } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const sidebarLinks = [
    { to: '/parent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/parent/children', label: 'My Children', icon: Baby },
    { to: '/parent/applications', label: 'Applications', icon: FileText },
    { to: '/parent/inbox', label: 'Inbox', icon: MessageSquare },
    { to: '/schools', label: 'Find Schools', icon: School },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed Sidebar */}
      <Sidebar 
        links={sidebarLinks} 
        title="Parent Portal"
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      {/* Main Content Area */}
      <div className="lg:ml-64">
        {/* Fixed Topbar */}
        <Topbar 
          title="Parent Dashboard" 
          subtitle={`Welcome back, ${user?.name || 'Parent'}!`}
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

