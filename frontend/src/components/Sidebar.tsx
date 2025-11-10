import { NavLink } from 'react-router-dom'
import { LucideIcon } from 'lucide-react'
import { cn } from '../lib/utils'

interface SidebarLink {
  to: string
  label: string
  icon: LucideIcon
}

interface SidebarProps {
  links: SidebarLink[]
  title: string
  isOpen?: boolean
  onClose?: () => void
}

export default function Sidebar({ links, title, isOpen = true, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && onClose && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 h-screen w-64 bg-card border-r border-border flex flex-col z-40 transition-transform duration-300 ease-in-out',
          !isOpen && 'lg:translate-x-0 -translate-x-full'
        )}
      >
        {/* Logo/Title Section */}
        <div className="h-16 flex items-center px-6 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Education Platform
          </p>
        </div>
      </aside>
    </>
  )
}

