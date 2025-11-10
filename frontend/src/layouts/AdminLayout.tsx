import { Outlet } from 'react-router-dom'
import { useState } from 'react'
import { LayoutDashboard, CheckCircle, FileText, Star } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import Breadcrumb from '../components/Breadcrumb'

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const sidebarLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/verification', label: 'Verification', icon: CheckCircle },
    { to: '/admin/reports', label: 'Reports', icon: FileText },
    { to: '/admin/featured', label: 'Featured Schools', icon: Star },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed Sidebar */}
      <Sidebar 
        links={sidebarLinks} 
        title="Admin Portal"
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      {/* Main Content Area */}
      <div className="lg:ml-64">
        {/* Fixed Topbar */}
        <Topbar 
          title="Platform Admin" 
          subtitle="System management and oversight"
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

