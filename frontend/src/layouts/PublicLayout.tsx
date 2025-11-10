import { Outlet, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useCallback } from 'react'
import { IconButton, Tooltip } from '@mui/material'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import Brightness7Icon from '@mui/icons-material/Brightness7'
import { useColorMode } from '../theme/ColorModeContext'
import { useAuth } from '../contexts/AuthContext'
import GlobalSearch from '../components/GlobalSearch'
import Footer from '../components/Footer'

export default function PublicLayout() {
  const { t, i18n } = useTranslation('common')
  const changeLang = useCallback((lng: string) => {
    i18n.changeLanguage(lng)
    localStorage.setItem('lang', lng)
  }, [i18n])
  const { mode, toggle } = useColorMode()
  const { isAuthenticated, user, logout } = useAuth()

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="border-b bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold text-blue-600" aria-label={t('appName')}>
            {t('appName')}
          </Link>
          <nav className="flex gap-4 text-sm items-center">
            <Link to="/schools" className="hover:text-blue-600 transition-colors" aria-label={t('nav.schools')}>
              {t('nav.schools')}
            </Link>
            <Link to="/apply" className="hover:text-blue-600 transition-colors" aria-label={t('nav.apply')}>
              {t('nav.apply')}
            </Link>
            
            {isAuthenticated ? (
              <>
                {user?.role === 'PARENT' && (
                  <Link to="/parent/dashboard" className="hover:text-blue-600 transition-colors">
                    Dashboard
                  </Link>
                )}
                {user?.role === 'SCHOOL_ADMIN' && (
                  <Link to="/school/dashboard" className="hover:text-blue-600 transition-colors">
                    Dashboard
                  </Link>
                )}
                {user?.role === 'PLATFORM_ADMIN' && (
                  <Link to="/admin/dashboard" className="hover:text-blue-600 transition-colors">
                    Admin
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="px-3 py-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1 border border-blue-600 text-blue-600 rounded hover:bg-blue-50 transition-colors"
                >
                  Register
                </Link>
              </>
            )}

            <select
              className="border rounded px-2 py-1 text-sm"
              aria-label="Language"
              value={i18n.language}
              onChange={(e) => changeLang(e.target.value)}
            >
              <option value="en">{t('lang.english')}</option>
              <option value="uz">{t('lang.uzbek')}</option>
              <option value="ru">{t('lang.russian')}</option>
            </select>
            
            <Tooltip title={mode === 'light' ? 'Dark mode' : 'Light mode'}>
              <IconButton aria-label="Toggle color mode" onClick={toggle} size="small">
                {mode === 'light' ? <Brightness4Icon fontSize="small" /> : <Brightness7Icon fontSize="small" />}
              </IconButton>
            </Tooltip>
          </nav>
        </div>
      </header>
      
      <main className="flex-1">
        <Outlet />
      </main>
      
      <Footer />
      
      <GlobalSearch />
    </div>
  )
}

