import { Link, useNavigate } from 'react-router-dom'
import { Search, Bell, Home, LogOut, User, Settings, Menu, Moon, Sun } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Button } from './ui/button'
import { Input } from './ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { useAuth } from '../contexts/AuthContext'
import { useDarkMode } from '../contexts/DarkModeContext'
import LanguageSelector from './LanguageSelector'

interface TopbarProps {
  title?: string
  subtitle?: string
  onMenuClick?: () => void
}

export default function Topbar({ title, subtitle, onMenuClick }: TopbarProps) {
  const { user, logout } = useAuth()
  const { isDarkMode, toggleDarkMode } = useDarkMode()
  const navigate = useNavigate()

  const getInitials = (name?: string) => {
    if (!name) return 'U'
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-16 bg-card/95 dark:bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/60 border-b border-border px-3 sm:px-4 lg:px-6 flex items-center justify-between shadow-sm transition-colors">
      {/* Left Section - Mobile Menu + Title */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden shrink-0"
          onClick={onMenuClick}
        >
          <Menu className="w-5 h-5" />
        </Button>

        {title && (
          <div className="hidden sm:block min-w-0">
            <h1 className="text-lg lg:text-xl font-semibold text-foreground truncate">{title}</h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-muted-foreground hidden md:block truncate">{subtitle}</p>
            )}
          </div>
        )}
      </div>

      {/* Center Section - Search (hidden on mobile) */}
      <div className="hidden md:flex flex-1 max-w-xs lg:max-w-md mx-2 lg:mx-4">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            className="pl-10 bg-background text-sm h-9"
          />
        </div>
      </div>

      {/* Right Section - Actions & User Menu */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Language Selector */}
        <LanguageSelector />

        {/* Dark Mode Toggle (hidden on mobile, shown in dropdown) */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleDarkMode}
          className="hidden sm:flex"
          title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-yellow-500 transition-transform hover:rotate-45" />
          ) : (
            <Moon className="w-5 h-5 transition-transform hover:-rotate-12" />
          )}
        </Button>

        {/* Notifications (hidden on mobile) */}
        <Button variant="ghost" size="icon" className="relative hidden sm:flex">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full animate-pulse" />
        </Button>

        {/* Home Link (hidden on mobile) */}
        <Button variant="ghost" size="icon" className="hidden md:flex" asChild>
          <Link to="/">
            <Home className="w-5 h-5" />
          </Link>
        </Button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 sm:h-10 sm:w-10 rounded-full p-0">
              <Avatar className="h-8 w-8 sm:h-10 sm:w-10">
                <AvatarImage src="" alt={user?.name || 'User'} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs sm:text-sm">
                  {getInitials(user?.name)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.email || 'user@example.com'}
                </p>
                <p className="text-xs leading-none text-muted-foreground mt-1">
                  Role: {user?.role?.replace('_', ' ') || 'Guest'}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            {/* Mobile: Dark Mode Toggle */}
            <DropdownMenuItem className="sm:hidden" onClick={toggleDarkMode}>
              {isDarkMode ? (
                <>
                  <Sun className="mr-2 h-4 w-4" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="mr-2 h-4 w-4" />
                  <span>Dark Mode</span>
                </>
              )}
            </DropdownMenuItem>
            
            {/* Mobile: Notifications */}
            <DropdownMenuItem className="sm:hidden">
              <Bell className="mr-2 h-4 w-4" />
              <span>Notifications</span>
              <span className="ml-auto text-xs bg-destructive text-destructive-foreground px-1.5 py-0.5 rounded-full">3</span>
            </DropdownMenuItem>
            
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive focus:bg-destructive/10"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

