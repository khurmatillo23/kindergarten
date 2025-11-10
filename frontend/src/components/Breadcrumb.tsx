import { Link, useLocation } from 'react-router-dom'

const breadcrumbNameMap: Record<string, string> = {
  '/': 'Home',
  '/schools': 'Schools',
  '/apply': 'Apply',
  '/parent': 'Parent Dashboard',
  '/parent/dashboard': 'Dashboard',
  '/parent/children': 'My Children',
  '/parent/applications': 'My Applications',
  '/school': 'School Dashboard',
  '/school/dashboard': 'Dashboard',
  '/school/admin/crm': 'CRM',
  '/school/admin/applicants': 'Applicants',
  '/school/admin/billing': 'Billing',
  '/admin': 'Admin',
  '/admin/dashboard': 'Dashboard',
  '/admin/verification': 'Verification',
  '/admin/reports': 'Reports',
  '/admin/featured': 'Featured Schools',
}

export default function Breadcrumb() {
  const location = useLocation()
  const pathnames = location.pathname.split('/').filter((x) => x)

  // Don't show breadcrumb on home page
  if (location.pathname === '/') return null

  return (
    <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-4">
      <Link to="/" className="hover:text-blue-600">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
        </svg>
      </Link>

      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`
        const isLast = index === pathnames.length - 1
        const breadcrumbName = breadcrumbNameMap[routeTo] || name.charAt(0).toUpperCase() + name.slice(1)

        return (
          <div key={routeTo} className="flex items-center">
            <span className="mx-2">/</span>
            {isLast ? (
              <span className="text-gray-900 font-medium">{breadcrumbName}</span>
            ) : (
              <Link to={routeTo} className="hover:text-blue-600">
                {breadcrumbName}
              </Link>
            )}
          </div>
        )
      })}
    </nav>
  )
}

